"""
Example usage of the rotor plane influence analyzer
"""
from pathlib import Path
from csv_parser import RotorDataParser
from analyzer import RotorPlaneAnalyzer


def main():
    """Example analysis workflow"""

    # Initialize parser and analyzer
    parser = RotorDataParser()
    analyzer = RotorPlaneAnalyzer()

    # Example 1: Analyze a specific order directory
    print("=" * 80)
    print("Example 1: Analyzing Order 10009")
    print("=" * 80)

    order_path = "../Order/10009"
    reference_run, correction_runs, run_files = parser.parse_order_directory(order_path)

    # Use run_files as correction runs since they contain the weight information
    if run_files:
        correction_runs = [run for run in run_files if run.correction_weights]

    if reference_run:
        print(f"\nReference Run: {reference_run.file_name}")
        print(f"  - Number of measurements: {len(reference_run.measurements)}")
        print(f"  - Average speed: {reference_run.get_avg_speed():.2f} RPM")

        # Print vibration statistics
        print("\n  Vibration Statistics:")
        stats = reference_run.get_vibration_stats()
        for field, values in stats.items():
            print(f"    {field}: mean={values['mean']:.4f}, std={values['std']:.4f}")

    print(f"\nCorrection Runs: {len(correction_runs)}")
    for i, run in enumerate(correction_runs, 1):
        print(f"  {i}. {run.file_name}")
        print(f"     - Measurements: {len(run.measurements)}")
        if run.correction_weights:
            for weight in run.correction_weights:
                print(f"     - Correction Weight: Plane {weight.plane}, "
                      f"{weight.mass_g:.2f}g @ {weight.angle_deg:.0f}°")

    # Example 2: Calculate influence coefficients
    print("\n" + "=" * 80)
    print("Example 2: Calculating Influence Coefficients")
    print("=" * 80)

    if reference_run and correction_runs:
        influence_coeffs = analyzer.calculate_all_influence_coefficients(
            reference_run, correction_runs
        )

        print(f"\nCalculated {len(influence_coeffs)} influence coefficients:")
        for coef in influence_coeffs[:10]:  # Show first 10
            print(f"  Plane {coef.correction_plane} → {coef.measurement_plane}: "
                  f"{coef.magnitude:.4f} ∠ {coef.phase_deg:.1f}°")

        # Generate influence matrix report
        print("\n" + analyzer.generate_influence_matrix_report(influence_coeffs))

    # Example 3: Calculate optimal correction weights
    print("\n" + "=" * 80)
    print("Example 3: Calculating Optimal Correction Weights")
    print("=" * 80)

    if reference_run and influence_coeffs:
        recommended_weights = analyzer.calculate_optimal_correction_weights(
            reference_run, influence_coeffs
        )

        print(f"\nRecommended correction weights ({len(recommended_weights)}):")
        for weight in recommended_weights:
            print(f"  Plane {weight.plane}: {weight.mass_g:.2f}g @ {weight.angle_deg:.1f}°")

    # Example 4: Complete analysis
    print("\n" + "=" * 80)
    print("Example 4: Complete Balancing Analysis")
    print("=" * 80)

    # Find final run
    final_run = None
    for run in run_files:
        if 'final' in run.file_name.lower():
            final_run = run
            break

    if reference_run and correction_runs:
        analysis = analyzer.analyze_order(
            order_id="10009",
            reference_run=reference_run,
            correction_runs=correction_runs,
            final_run=final_run
        )

        print(f"\nOrder: {analysis.order_id}")
        print(f"Influence Coefficients: {len(analysis.influence_coefficients)}")
        print(f"Recommended Weights: {len(analysis.recommended_weights)}")

        if analysis.vibration_reduction:
            print("\nVibration Reduction:")
            for field, reduction in analysis.vibration_reduction.items():
                print(f"  {field}: {reduction:.2f}%")

    # Example 5: Parse single files
    print("\n" + "=" * 80)
    print("Example 5: Parse Individual Files")
    print("=" * 80)

    ref_file = "../Order/10009/Ref_Run.csv"
    if Path(ref_file).exists():
        run = parser.parse_file(ref_file)
        print(f"\nParsed: {run.file_name}")
        print(f"Measurements: {len(run.measurements)}")
        if run.measurements:
            first = run.measurements[0]
            print(f"\nFirst measurement:")
            print(f"  Speed: {first.speed_rpm} RPM")
            print(f"  P1: {first.p1_amount:.4f} mm/s @ {first.p1_angle:.0f}°")
            print(f"  P2: {first.p2_amount:.4f} mm/s @ {first.p2_angle:.0f}°")

    print("\n" + "=" * 80)
    print("Analysis Complete!")
    print("=" * 80)


if __name__ == "__main__":
    main()
