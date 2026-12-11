import pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline" / "src"))
SAMPLES = ROOT / "docs" / "research" / "samples"
FIX = pathlib.Path(__file__).parent / "fixtures"
