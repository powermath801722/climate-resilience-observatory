# Shared research brief (for every research agent)

Project: Climate Resilience and Urban Heat Intelligence Observatory, an installable PWA research platform.
Pilot region: Miami-Dade, Broward and Palm Beach counties, Florida. Must generalise to other regions later.

PRIMARY RESEARCH QUESTION: How do climate change, urban development, environmental conditions and
socioeconomic inequalities interact to produce unequal heat exposure and health risks, and which
scientifically supported interventions most effectively improve urban resilience?

## How to find sources (no invented references, ever)
Discover literature ONLY through live APIs, so every work demonstrably exists:
- OpenAlex: curl -s "https://api.openalex.org/works?search=QUERY&filter=from_publication_date:2015-01-01&sort=cited_by_count:desc&per-page=25"
  (also filter=type:review for reviews; abstract_inverted_index gives the abstract)
- Crossref: curl -s "https://api.crossref.org/works/DOI"  (confirm title/authors/year/venue; check "update-to"/"relation" for retractions/corrections)
- Europe PMC: https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=...&format=json
- PubMed E-utilities: https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=...&retmode=json
Send header: -A "climate-observatory-research/0.1". Be polite: pause ~0.2s between calls.
Official reports (IPCC, WHO, NOAA, EPA, CDC, county plans) may be cited by URL; fetch the URL to confirm it loads.
Only state a paper's findings from its abstract or a page you actually read. If you only saw the title, say "findings not reviewed".

## Integrity rules
Never confuse: weather/climate; air temperature/land surface temperature; exposure/vulnerability;
correlation/causation; statistical/practical significance; projections/observations; area-level/individual.
Address ecological fallacy, confounding, selection bias, spatial autocorrelation, MAUP, temporal mismatch, uncertainty.
Targets: ~15 publications per division (foundational + last 5 years + systematic reviews/meta-analyses),
>=3 case studies, >=3 interventions with evidence quality. Targets, not quotas: say when evidence is thin.

## Output format (exactly, so files can be merged)
1. docs/research/DIVISION.md  (DIVISION = the slug you are given). Sections:
   Scope; Core concepts and terminology; Foundational work; Recent work (last 5 years);
   Systematic reviews and meta-analyses; Consensus; Live disagreements and competing explanations;
   Methods and measurement limits; Relevant datasets; Case studies (with evidence strength);
   Interventions (claimed vs measured effect, evidence grade); Research gaps this app could address;
   Implications for the Observatory (what the app may and may NOT claim); Sources (list of ids).
   Cite inline as [source-id].
2. docs/research/_sources/DIVISION.json : JSON array, one object per source, CSL-JSON style:
   {"id":"lastname2019-keyword","type":"article-journal"|"report"|"dataset"|"webpage",
    "title":"","author":[{"family":"","given":""}] or "institution":"", "issued":{"date-parts":[[2019]]},
    "container-title":"","DOI":"10.x/..." (bare, lowercase; omit if none),"URL":"",
    "x-study-design":"","x-evidence-class":"primary"|"systematic-review"|"meta-analysis"|"assessment"|"official-report"|"dataset"|"technical-doc"|"commentary",
    "x-geography":"","x-findings":"","x-limitations":"","x-division":"DIVISION",
    "x-verified":"crossref"|"openalex"|"url"|"unverified","x-retrieved":"2026-12-10"}
   Every DOI must have been resolved by you via Crossref or OpenAlex; copy title/authors/year from that response.
3. docs/research/_claims/DIVISION.csv with header:
   claim_id,division,claim,source_id,location,evidence_class,confidence[,grade,grade_framework,grade_reason]
   (claim_id like DIVISION-001; location = "abstract" or section name;
    confidence = high|moderate|low: the author's confidence that the claim faithfully reflects its source;
    grade = high|moderate|low|very low: GRADE-style certainty per research-governance.md s.2, only with a framework
    (e.g. GRADE) and a reason; omitted or blank means "not graded")
   Include 20-40 key claims used in the dossier.
Write files with the Write tool or python. Validate the JSON parses (python3 -m json.tool).
Do NOT git commit. Finish with a short report: counts, thin areas, anything unverified.
