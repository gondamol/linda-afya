"""Every model: layer, SQL file, documentation, quality tests and (for marts)
which columns are counts to suppress. The data dictionary and the test suite
are generated from this one place."""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class Test:
    kind: str  # not_null | unique | accepted_values | range | relationships | expression | freshness
    column: str | None = None
    args: dict = field(default_factory=dict)
    severity: str = "error"  # error fails the run; warn is reported only

    def label(self) -> str:
        bits = [self.kind]
        if self.column:
            bits.append(self.column)
        if self.kind == "relationships":
            bits.append("-> " + self.args["to"])
        if self.kind == "expression":
            bits.append(self.args["name"])
        return " ".join(bits)


@dataclass
class Column:
    name: str
    description: str
    unit: str = ""


@dataclass
class Model:
    name: str
    layer: str  # staging | intermediate | marts
    description: str
    columns: list[Column]
    tests: list[Test] = field(default_factory=list)
    sql: str | None = None  # file under models/<layer>/, defaults to <name>.sql
    counts: list[str] = field(default_factory=list)  # count columns to suppress on export
    # Columns derived from a count (medians, means): suppressed with it.
    suppress_with: dict[str, str] = field(default_factory=dict)
    exported: bool = False

    @property
    def table(self) -> str:
        return f"{self.layer}.{self.name}"

    @property
    def sql_file(self) -> str:
        return f"{self.layer}/{self.sql or self.name}.sql"


C = Column
T = Test

RISK_LEVELS = ["low", "elevated", "high"]
SEXES = ["male", "female"]
AGE_BANDS = ["18-29", "30-44", "45-59", "60+", "unknown"]
STAGES = ["screened", "referred", "linked", "treated", "controlled"]
LEVELS = ["URGENT_REFERRAL", "REFER_24H", "HOME_FOLLOW_UP"]
OUTCOMES = ["pending", "reached_care", "not_reached", "not_referred"]
QUARANTINE_REASONS = [
    "orphan_member",
    "future_date",
    "implausible_bp",
    "implausible_bmi",
    "implausible_waist",
    "duplicate_visit",
    "implausible_glucose",
]

DIMENSIONS = [
    C("ward_id", "Ward (join to dim_ward)"),
    C("sex", "Sex as recorded at registration", "male / female"),
    C("age_band", "Age band at first screening", "years: 18-29, 30-44, 45-59, 60+, unknown"),
]

MODELS: list[Model] = [
    # ------------------------------------------------------------------ staging
    Model(
        "stg_wards",
        "staging",
        "One row per ward, latest version.",
        [C("ward_id", "Ward id"), C("ward_name", "Ward name"), C("sub_county", "Sub-county"), C("county", "County"), C("updated_at", "Last change on the server", "UTC")],
        [T("unique", "ward_id"), T("not_null", "ward_name")],
    ),
    Model(
        "stg_chps",
        "staging",
        "One row per CHP account, latest version. Names and phone numbers are never loaded.",
        [C("chp_id", "CHP account id (internal only, never exported)"), C("ward_id", "CHP's ward"), C("created_at", "Account created", "UTC"), C("updated_at", "Last change on the server", "UTC")],
        [T("unique", "chp_id"), T("relationships", "ward_id", {"to": "staging.stg_wards.ward_id"}, "warn")],
    ),
    Model(
        "stg_members",
        "staging",
        "One row per community member, latest version. study_id, date of birth, GPS, name and phone are never loaded.",
        [C("member_id", "Member id (internal only, never exported)"), C("chp_id", "Registering CHP"), C("ward_id", "Ward"), C("sex", "Sex", "male / female"), C("consent_at", "Consent recorded", "UTC"), C("created_at", "Registered", "UTC"), C("updated_at", "Last change on the server", "UTC")],
        [
            T("unique", "member_id"),
            T("not_null", "sex"),
            T("accepted_values", "sex", {"values": SEXES}),
            T("relationships", "ward_id", {"to": "staging.stg_wards.ward_id"}),
        ],
    ),
    Model(
        "stg_assessments",
        "staging",
        "Screening visits: latest version per id, typed, with units fixed. Rows failing a check go to staging.quarantine.",
        [
            C("assessment_id", "Visit id (internal only)"),
            C("member_id", "Member"),
            C("chp_id", "CHP who did the visit"),
            C("visit_at", "Visit time", "UTC"),
            C("findrisc_score", "FINDRISC score", "points, 0-18"),
            C("cvd_risk_colour", "WHO/ISH chart colour", "green ... deepred"),
            C("sbp", "Systolic BP (after swap fix)", "mmHg"),
            C("dbp", "Diastolic BP (after swap fix)", "mmHg"),
            C("bmi", "Body-mass index", "kg/m²"),
            C("waist_cm", "Waist circumference (inches converted)", "cm"),
            C("combined_risk_level", "Combined risk level from the app's rules", "low / elevated / high"),
            C("referral_made", "Visit made a referral", "boolean"),
            C("outcomes", "Clinical outcomes recorded at the visit", "JSON"),
            C("bp_swapped_fixed", "SBP/DBP were entered the wrong way round and swapped back", "boolean"),
            C("waist_converted", "Waist was entered in inches and converted", "boolean"),
            C("updated_at", "Last change on the server", "UTC"),
        ],
        [
            T("unique", "assessment_id"),
            T("not_null", "member_id"),
            T("not_null", "visit_at"),
            T("accepted_values", "combined_risk_level", {"values": RISK_LEVELS}),
            T("range", "sbp", {"min": "{{ sbp_min }}", "max": "{{ sbp_max }}"}),
            T("range", "dbp", {"min": "{{ dbp_min }}", "max": "{{ dbp_max }}"}),
            T("range", "waist_cm", {"min": "{{ waist_min }}", "max": "{{ waist_max }}"}),
            T("range", "bmi", {"min": "{{ bmi_min }}", "max": "{{ bmi_max }}"}),
            T("relationships", "member_id", {"to": "staging.stg_members.member_id"}),
            T("expression", None, {"name": "visit not after it reached the server", "sql": "visit_at <= updated_at + interval 1 day"}),
            T("freshness", "updated_at", {"max_age_days": 7}, "warn"),
        ],
    ),
    Model(
        "stg_danger_checks",
        "staging",
        "Danger-sign checks: latest version per id, glucose normalised to mmol/L.",
        [
            C("check_id", "Check id (internal only)"),
            C("member_id", "Member"),
            C("check_at", "Check time", "UTC"),
            C("level", "Referral level from the danger-sign rules", "URGENT_REFERRAL / REFER_24H / HOME_FOLLOW_UP"),
            C("glucose_mmol", "Finger-prick glucose", "mmol/L"),
            C("glucose_unit_fixed", "A mg/dL number saved as mmol/L, converted", "boolean"),
            C("referral_outcome", "What happened to the referral", "pending / reached_care / not_reached / not_referred"),
            C("outcome_at", "When the outcome happened", "UTC"),
        ],
        [
            T("unique", "check_id"),
            T("accepted_values", "level", {"values": LEVELS}),
            T("accepted_values", "referral_outcome", {"values": OUTCOMES}),
            T("range", "glucose_mmol", {"min": "{{ glucose_min }}", "max": "{{ glucose_max }}"}),
            T("relationships", "member_id", {"to": "staging.stg_members.member_id"}),
        ],
    ),
    Model(
        "quarantine",
        "staging",
        "Every row kept out of the models, with the reason. Nothing is dropped silently.",
        [C("source_table", "Table the row came from"), C("row_id", "Row id"), C("reason", "Why it was kept out", ", ".join(QUARANTINE_REASONS)), C("event_at", "Visit or check time as recorded", "UTC"), C("updated_at", "Last change on the server", "UTC")],
        [T("accepted_values", "reason", {"values": QUARANTINE_REASONS}), T("not_null", "row_id")],
    ),
    # ------------------------------------------------------------- intermediate
    Model(
        "int_visits",
        "intermediate",
        "One row per person per screening visit, with outcome fields unpacked.",
        [
            C("assessment_id", "Visit id (internal only)"),
            C("member_id", "Member (internal only)"),
            C("visit_month", "Calendar month of the visit", "date (first of month)"),
            C("age_band", "Age band at this visit", "18-29, 30-44, 45-59, 60+"),
            C("findrisc_score", "FINDRISC score at this visit", "points, 0-18"),
            C("cvd_risk_colour", "WHO/ISH chart colour at this visit", "green ... deepred"),
            C("bp_measured", "Both BP values recorded", "boolean"),
            C("bp_controlled", "BP below the shared control threshold; null if not measured", "boolean"),
            C("referral_completed", "Visit records that a referral reached care", "boolean"),
            C("on_bp_meds", "On BP medicine at this visit", "boolean"),
            C("on_dm_meds", "On diabetes medicine at this visit", "boolean"),
            C("dm_controlled_reported", "Clinician-reported diabetes control; null if not recorded", "boolean"),
            C("outcomes_recorded", "The outcomes section was filled", "boolean"),
            C("sync_lag_hours", "Time from the visit being saved to reaching the server", "hours"),
            C("visit_seq", "1 for the person's first visit, 2 for the second, ...", "integer"),
            C("is_latest", "The person's latest visit", "boolean"),
        ],
        [T("unique", "assessment_id"), T("not_null", "ward_id"), T("expression", None, {"name": "one latest visit per person", "sql": "member_id not in (select member_id from intermediate.int_visits where is_latest group by member_id having count(*) > 1)"})],
    ),
    Model(
        "int_person_status",
        "intermediate",
        "One row per screened person: care-cascade stage at the cut-off and the dates the follow-up indicators need. Stage rules mirror careStage() in src/db/careCascade.ts.",
        [
            C("member_id", "Member (internal only)"),
            C("first_screen_at", "First visit or danger-sign check", "UTC"),
            C("cohort_month", "Month of first screening", "date (first of month)"),
            C("ever_at_risk", "Any visit at elevated or high risk", "boolean"),
            C("ever_referred", "Ever referred (visit or danger-sign check)", "boolean"),
            C("first_referral_at", "First referral", "UTC"),
            C("ever_linked", "Ever recorded as reaching care", "boolean"),
            C("first_linked_at", "First record of reaching care", "UTC"),
            C("care_stage", "Highest stage reached", ", ".join(STAGES)),
            C("stage_rank", "care_stage as 0-4", "integer"),
            C("next_visit_after_referral_at", "First visit after the first referral", "UTC"),
            C("latest_next_followup_at", "When the latest visit said to come back", "UTC"),
        ],
        [
            T("unique", "member_id"),
            T("accepted_values", "care_stage", {"values": STAGES}),
            T("accepted_values", "age_band", {"values": AGE_BANDS}),
            T("expression", None, {"name": "treated or controlled implies linked", "sql": "stage_rank < 3 or ever_linked"}),
        ],
    ),
    # -------------------------------------------------------------------- marts
    Model(
        "fct_care_cascade",
        "marts",
        "Care cascade by ward, cohort month (month of first screening), sex and age band. Status as of the cut-off. Stages from referred on are cumulative.",
        [
            *DIMENSIONS[:1],
            C("cohort_month", "Month of first screening", "date (first of month)"),
            *DIMENSIONS[1:],
            C("screened", "People screened (indicator: screened)", "people"),
            C("at_risk", "Screened people ever at elevated or high risk (indicator: at_risk)", "people"),
            C("referred", "Reached at least 'referred' (indicator: referred)", "people"),
            C("linked", "Reached at least 'linked' (indicator: linked)", "people"),
            C("treated", "Reached at least 'treated' (indicator: treated)", "people"),
            C("controlled", "Controlled at the latest visit (indicator: controlled)", "people"),
            C("on_bp_meds_measured", "On BP medicine at the latest visit, BP measured (bp_control_rate denominator)", "people"),
            C("bp_controlled", "Of those, BP controlled (bp_control_rate numerator)", "people"),
        ],
        [
            T("not_null", "ward_id"),
            T("not_null", "cohort_month"),
            T("accepted_values", "sex", {"values": SEXES}),
            T("expression", None, {"name": "cascade is monotonic", "sql": "screened >= referred and referred >= linked and linked >= treated and treated >= controlled"}),
            T("expression", None, {"name": "at risk within screened", "sql": "at_risk <= screened"}),
            T("expression", None, {"name": "bp controlled within denominator", "sql": "bp_controlled <= on_bp_meds_measured"}),
        ],
        counts=["screened", "at_risk", "referred", "linked", "treated", "controlled", "on_bp_meds_measured", "bp_controlled"],
        exported=True,
    ),
    Model(
        "fct_followup",
        "marts",
        "Follow-up after referral by ward, referral month, sex and age band: time to follow-up, time to linkage and loss to follow-up.",
        [
            *DIMENSIONS[:1],
            C("referral_month", "Month of first referral", "date (first of month)"),
            *DIMENSIONS[1:],
            C("referred", "People referred", "people"),
            C("followed_up", "Referred people with a later visit", "people"),
            C("median_days_to_followup", "Median days from first referral to next visit (indicator: time_to_followup)", "days"),
            C("linked", "Referred people ever linked", "people"),
            C("linked_after_referral", "Linked after the referral (not already in care)", "people"),
            C("median_days_to_linkage", "Median days from referral to reaching care (indicator: time_to_linkage)", "days"),
            C("lost_to_followup", "Referred, not linked, overdue past the grace period (indicator: lost_to_followup)", "people"),
        ],
        [
            T("not_null", "referral_month"),
            T("expression", None, {"name": "followed up within referred", "sql": "followed_up <= referred and linked <= referred and lost_to_followup <= referred"}),
            T("range", "median_days_to_followup", {"min": 0, "max": 800}),
            T("range", "median_days_to_linkage", {"min": 0, "max": 800}),
        ],
        counts=["referred", "followed_up", "linked", "linked_after_referral", "lost_to_followup"],
        suppress_with={"median_days_to_followup": "followed_up", "median_days_to_linkage": "linked_after_referral"},
        exported=True,
    ),
    Model(
        "fct_bp_control",
        "marts",
        "BP control over time for people in care: per month, people on BP medicine with BP measured that month and how many were controlled.",
        [
            C("month", "Calendar month", "date (first of month)"),
            *DIMENSIONS,
            C("on_bp_meds_measured", "People on BP medicine with BP measured this month", "people"),
            C("bp_controlled", "Of those, BP below the shared threshold", "people"),
            C("mean_sbp", "Mean systolic BP", "mmHg"),
            C("mean_dbp", "Mean diastolic BP", "mmHg"),
        ],
        [T("not_null", "month"), T("expression", None, {"name": "controlled within denominator", "sql": "bp_controlled <= on_bp_meds_measured"}), T("range", "mean_sbp", {"min": "{{ sbp_min }}", "max": "{{ sbp_max }}"})],
        counts=["on_bp_meds_measured", "bp_controlled"],
        suppress_with={"mean_sbp": "on_bp_meds_measured", "mean_dbp": "on_bp_meds_measured"},
        exported=True,
    ),
    Model(
        "fct_glucose_control",
        "marts",
        "Diabetes control over time for people in care: per month, people on diabetes medicine, clinician-reported control, and finger-prick glucose readings (median only; not fasting values, so no threshold is applied).",
        [
            C("month", "Calendar month", "date (first of month)"),
            *DIMENSIONS,
            C("on_dm_meds", "People on diabetes medicine at a visit this month", "people"),
            C("dm_control_reported", "Of those, control recorded by a clinician", "people"),
            C("dm_controlled", "Of those, reported controlled", "people"),
            C("glucose_readings", "Finger-prick readings at danger-sign checks", "readings"),
            C("median_glucose_mmol", "Median finger-prick glucose", "mmol/L"),
        ],
        [T("not_null", "month"), T("expression", None, {"name": "controlled within reported", "sql": "dm_controlled <= dm_control_reported and dm_control_reported <= on_dm_meds"}), T("range", "median_glucose_mmol", {"min": "{{ glucose_min }}", "max": "{{ glucose_max }}"})],
        counts=["on_dm_meds", "dm_control_reported", "dm_controlled", "glucose_readings"],
        suppress_with={"median_glucose_mmol": "glucose_readings"},
        exported=True,
    ),
    Model(
        "fct_bp_control_cohort",
        "marts",
        "BP control 3 and 6 months after a person is first recorded on BP medicine, by ward, start month, sex and age band (indicators bp_control_3m and bp_control_6m).",
        [
            *DIMENSIONS[:1],
            C("start_month", "Month first recorded on BP medicine", "date (first of month)"),
            *DIMENSIONS[1:],
            C("months_after_start", "Horizon", "3 or 6 months"),
            C("eligible", "People whose window (horizon ± bp_control_window_months) closed before the cut-off", "people"),
            C("measured_in_window", "Of those, BP measured at a visit in the window", "people"),
            C("controlled", "Of those, BP below the shared threshold at the visit closest to the horizon", "people"),
        ],
        [
            T("accepted_values", "months_after_start", {"values": [3, 6]}),
            T("expression", None, {"name": "controlled within measured within eligible", "sql": "controlled <= measured_in_window and measured_in_window <= eligible"}),
        ],
        counts=["eligible", "measured_in_window", "controlled"],
        exported=True,
    ),
    Model(
        "fct_risk_profile",
        "marts",
        "Risk at first screening by ward, sex, age band, combined risk level and WHO/ISH chart colour (screening yield and equity checks). Levels are the app's own.",
        [
            *DIMENSIONS,
            C("combined_risk_level", "Combined risk level at the first visit", "low / elevated / high"),
            C("cvd_risk_colour", "WHO/ISH chart colour at the first visit", "green / yellow / orange / red / deepred"),
            C("people", "People", "people"),
            C("referred_at_first_visit", "Referred at the first visit", "people"),
            C("mean_findrisc_score", "Mean FINDRISC score", "points"),
        ],
        [
            T("accepted_values", "combined_risk_level", {"values": RISK_LEVELS}),
            T("accepted_values", "cvd_risk_colour", {"values": ["green", "yellow", "orange", "red", "deepred"]}),
            T("expression", None, {"name": "referred within people", "sql": "referred_at_first_visit <= people"}),
        ],
        counts=["people", "referred_at_first_visit"],
        suppress_with={"mean_findrisc_score": "people"},
        exported=True,
    ),
    Model(
        "dim_ward",
        "marts",
        "Wards with their CHP count and people screened.",
        [C("ward_id", "Ward id"), C("ward_name", "Ward name"), C("sub_county", "Sub-county"), C("county", "County"), C("chps", "CHP accounts in the ward", "CHPs"), C("people_screened", "People screened", "people")],
        [T("unique", "ward_id"), T("not_null", "ward_name")],
        counts=["people_screened"],
        exported=True,
    ),
    Model(
        "dim_chp",
        "marts",
        "CHP workload and data quality. chp_key is a stable surrogate: no names, phones or account ids.",
        [
            C("chp_key", "Surrogate key", "CHP-001 ..."),
            C("ward_id", "CHP's ward"),
            C("people", "People this CHP has screened", "people"),
            C("visits", "Screening visits", "visits"),
            C("active_weeks", "Weeks with at least one visit", "weeks"),
            C("visits_per_active_week", "Visits per active week", "visits/week"),
            C("completeness", "Share of visits with BP measured and outcomes recorded (indicator: data_completeness)", "proportion"),
            C("timeliness_7d", "Share of visits on the server within 7 days (indicator: timeliness)", "proportion"),
            C("median_sync_lag_hours", "Median time from saving a visit to it reaching the server", "hours"),
            C("quarantined_visits", "Visits kept out by quality checks", "visits"),
        ],
        [T("unique", "chp_key"), T("range", "completeness", {"min": 0, "max": 1}), T("range", "timeliness_7d", {"min": 0, "max": 1})],
        exported=True,
    ),
]

# Columns that must never appear in a mart (direct or account identifiers).
FORBIDDEN_MART_COLUMNS = {"member_id", "assessment_id", "check_id", "chp_id", "study_id", "dob", "name", "phone", "national_id", "gps_lat", "gps_lng"}


def by_name(name: str) -> Model:
    return next(m for m in MODELS if m.name == name)
