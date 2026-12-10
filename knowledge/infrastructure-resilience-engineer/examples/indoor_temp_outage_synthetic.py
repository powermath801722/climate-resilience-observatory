#!/usr/bin/env python3
"""
SYNTHETIC, MODELLED indoor temperature during a power outage - lumped-capacitance (1R1C) model.

!!! Every number this script prints is MODELLED from SYNTHETIC inputs chosen for teaching.
!!! No parameter describes a real building, a real outage or South Florida weather.
!!! Do not quote any output as a finding about Miami-Dade, Broward, Palm Beach or any dwelling.

Model (single thermal zone, one resistance, one capacitance):

    C * dT/dt = UA * (T_out(t) - T) + Q_int + Q_sol(t)

    T      indoor air + fabric temperature (one node), degC
    C      effective thermal capacitance, J/K
    UA     overall heat-loss coefficient (conduction + infiltration), W/K
    Q_int  internal gains with AC off (people, remaining appliances), W
    Q_sol  solar gains through roof and windows, W (half-sine, daytime only)
    tau    = C / UA, the time constant, s

Assumptions that make this a teaching model, not a prediction:
  - one node: no separate roof, wall, furniture or air temperatures; no stratification;
  - no humidity, no latent loads, no ventilation behaviour (windows), no night flushing;
  - outdoor temperature is a synthetic sinusoid, not observed or forecast data;
  - constant UA (no wind dependence); solar gain is a fixed synthetic profile.

Checks: (1) explicit-Euler solution vs the analytic solution for constant outdoor temperature and no gains;
(2) energy-balance steady state for constant forcing.

Run: python3 indoor_temp_outage_synthetic.py   (numpy only; no network)
"""
import numpy as np

DT = 60.0                      # time step, s
HOURS = 72                     # simulate 3 days after the outage starts
T_START = 24.0                 # indoor temperature when power fails (synthetic AC setpoint), degC
OUTAGE_START_HOUR = 12.0       # local clock hour the outage starts (synthetic)
UA = 250.0                     # W/K (synthetic)
Q_INT = 300.0                  # W (synthetic)
REF_LEVELS = (26.0, 28.0, 31.0)  # reference lines only (see note in output), degC


def t_out(clock_h):
    """Synthetic outdoor air temperature: min 26 degC at 06:00, max 33 degC at 18:00 (pure sinusoid)."""
    return 29.5 - 3.5 * np.cos(2 * np.pi * (clock_h - 6.0) / 24.0)


def q_sol(clock_h, peak_w):
    """Synthetic solar gain: half-sine between 07:00 and 19:00, zero at night."""
    h = clock_h % 24.0
    return np.where((h > 7.0) & (h < 19.0), peak_w * np.sin(np.pi * (h - 7.0) / 12.0), 0.0)


def simulate(tau_h, solar_peak_w, ua=UA, q_int=Q_INT, t0=T_START, hours=HOURS, start_h=OUTAGE_START_HOUR,
             const_out=None):
    c = ua * tau_h * 3600.0
    n = int(hours * 3600 / DT)
    t = np.empty(n + 1)
    t[0] = t0
    clock = start_h + np.arange(n + 1) * DT / 3600.0
    for k in range(n):
        to = const_out if const_out is not None else t_out(clock[k])
        qs = 0.0 if const_out is not None else q_sol(clock[k], solar_peak_w)
        t[k + 1] = t[k] + DT / c * (ua * (to - t[k]) + q_int + qs)
    return clock, t


def first_crossing(hours_since, temps, level):
    idx = np.nonzero(temps >= level)[0]
    return None if len(idx) == 0 else hours_since[idx[0]]


def check_analytic():
    """Constant outdoor 32 degC, no gains: T(t) = T_out + (T0 - T_out) exp(-t/tau)."""
    tau_h, tout = 10.0, 32.0
    clock, temps = simulate(tau_h, 0.0, q_int=0.0, const_out=tout, hours=48)
    hrs = clock - clock[0]
    exact = tout + (T_START - tout) * np.exp(-hrs / tau_h)
    err = np.max(np.abs(temps - exact))
    assert err < 0.02, err
    return err


def check_steady_state():
    """Constant forcing: T_ss = T_out + Q/UA. 30 degC outdoor, 300 W internal -> 31.2 degC."""
    clock, temps = simulate(5.0, 0.0, const_out=30.0, hours=120)
    expected = 30.0 + Q_INT / UA
    assert abs(temps[-1] - expected) < 0.01, (temps[-1], expected)
    return temps[-1], expected


def main():
    print("SYNTHETIC INPUTS, MODELLED OUTPUT - teaching example, not a prediction for any building or place")
    print(f"model=1R1C lumped capacitance  dt={DT:.0f}s  UA={UA:.0f} W/K  Q_int={Q_INT:.0f} W  "
          f"T_start={T_START} degC  outage starts {OUTAGE_START_HOUR:02.0f}:00 (synthetic clock)")
    print("outdoor air: synthetic sinusoid 26-33 degC (min 06:00, max 18:00); solar: synthetic half-sine 07-19 h\n")

    err = check_analytic()
    ss, exp_ss = check_steady_state()
    print(f"check 1  Euler vs analytic decay (tau=10 h, T_out=32 constant): max abs error = {err:.4f} K  PASS")
    print(f"check 2  steady state with constant forcing: simulated {ss:.3f} degC vs Q/UA rule {exp_ss:.3f} degC  PASS\n")

    scenarios = [
        ("light construction (tau=10 h)", 10.0, 1500.0),
        ("medium construction (tau=20 h)", 20.0, 1500.0),
        ("heavy construction (tau=40 h)", 40.0, 1500.0),
        ("medium, solar gain reduced to 1000 W", 20.0, 1000.0),
    ]
    header = f"{'scenario':<40}{'T@6h':>7}{'T@24h':>7}{'max d1':>8}{'max d3':>8}{'min d3':>8}" + \
        "".join(f"{'h>=' + format(lv, '.0f'):>8}" for lv in REF_LEVELS)
    print(header)
    print("-" * len(header))
    for name, tau_h, peak in scenarios:
        clock, temps = simulate(tau_h, peak)
        hrs = clock - clock[0]
        at = lambda h: temps[int(h * 3600 / DT)]
        d1 = temps[hrs <= 24].max()
        d3 = temps[hrs > 48]
        cross = [first_crossing(hrs, temps, lv) for lv in REF_LEVELS]
        cells = "".join(f"{('never' if c is None else format(c, '.1f')):>8}" for c in cross)
        print(f"{name:<40}{at(6):7.1f}{at(24):7.1f}{d1:8.1f}{d3.max():8.1f}{d3.min():8.1f}{cells}")

    print("\nColumns: T@6h, T@24h = modelled indoor temperature 6 and 24 h after power loss; max d1 = maximum in the")
    print("first 24 h; max d3 / min d3 = maximum / minimum during hours 48-72; h>=X = hours until indoor first reaches X degC.")
    print("Reference lines 26 and 31 degC are the indoor ambient conditions in a laboratory crossover trial in which core")
    print("temperature rose meaningfully at 31 degC but not at 26 degC [meade2024-indoor-overheating-rct]; they are NOT")
    print("validated safety thresholds for humid South Florida homes. 28 degC is an arbitrary midpoint.")
    print("Interpretation limits: the 'solar gain reduced' row is a parameter change, not an estimate of any real cool roof;")
    print("humidity is ignored, so heat stress (heat index) is not represented at all. Grade as evidence: none (synthetic).")


if __name__ == "__main__":
    main()
