# Grouper: interactive demo

A small web app around [Grouper](https://github.com/mosdef-hub/Grouper), the
symmetry-aware functional-group graph library described in
[npj Computational Materials (2026)](https://www.nature.com/articles/s41524-026-02263-y).

| Tab | What it does | Downloads |
| --- | --- | --- |
| Fragment a molecule | SMILES → group graph using the UNIFAC, Joback or SAFT-γ Mie library, with atoms coloured by group | Grouper JSON, CSV, SVG |
| Enumerate a chemical space | Every distinct molecule built from *n* chosen groups (`exhaustive_generate`) | CSV, SDF, Grouper JSON |
| Random sampling | Distinct molecules drawn at random from a group set | CSV, SDF, Grouper JSON |
| Substitute at a hotspot | Click a position on a molecule and get every replacement that could sit there — one group or a connected fragment of up to three — keeping the bonds the old group carried | CSV, SDF, Grouper JSON |

Requests are capped (≤ 6 groups per molecule for enumeration, ≤ 250k coloured
graphs, ≤ 200 samples, ≤ 40 heavy atoms per scaffold) so the shared CPU stays
responsive. Run Grouper locally for anything bigger.

## How the substitution tab works

The scaffold is fragmented into a port graph, so "what else could sit here?"
becomes a graph edit: drop the chosen node, then re-attach its neighbours to
the ports of whatever replaces it. `Group.possible_attachments(k)` supplies the
symmetry-distinct ways a group can take *k* bonds, which keeps ortho/meta/para
apart without listing any of them twice; candidates that fail to lower to a
valid molecule (an aliphatic group on an aromatic ring bond, say) are dropped,
as are swaps that reproduce the scaffold. **Exact fit** offers only
replacements whose ports exactly cover the bonds they must satisfy; **allow
spare ports** also admits larger ones, whose leftover ports lower to hydrogen.

The replacement can be **1–3 groups**. Above one, the search enumerates every
connected shape on that many nodes (`_connected_edge_sets`), every way of
distributing the hotspot's old bonds across them, and every port assignment —
so a two-group fragment at a two-bond hotspot yields linkers (`-CH2-O-`
inserted into a chain) as well as branches. Results are deduplicated on
canonical SMILES, which absorbs the symmetry the port enumeration doesn't.

Work is capped at `MAX_MUTATE_BUILDS` (20,000 graph builds, roughly 4s) and the
result says when a search was cut short. The whole library is fine for one or
two groups (≈0.1–1s); three needs the **Build replacements from** picker to
narrow the pool, and a live hint estimates the search width before you run it.

Not every molecule/library pair works: a few fragment but don't rebuild into a
complete structure (a port stays open and shows up as `*`). The tab detects
that when the scaffold loads and asks for a different library.

## Run locally

```sh
docker build -t grouper-demo .
docker run --rm -p 7860:7860 grouper-demo
# open http://localhost:7860
```

Or, inside an existing Grouper dev environment (nauty's `geng`/`vcolg` must be on `PATH`):

```sh
pip install gradio==6.32.0
python app.py
```

## Deploy (Google Cloud Run)

Hosted on Cloud Run in the GCP project `grouper-demo-0348`
(scales to zero, max 1 instance). Redeploy from this directory with:

```sh
gcloud run deploy grouper-demo --source . --region us-central1 \
  --project grouper-demo-0348 \
  --allow-unauthenticated --memory 2Gi --cpu 2 \
  --min-instances 0 --max-instances 1 --concurrency 20 \
  --timeout 300 --session-affinity --cpu-boost --set-env-vars GROUPER_PROCS=2 \
  --service-account grouper-demo-runtime@grouper-demo-0348.iam.gserviceaccount.com
```

The service runs as `grouper-demo-runtime`, a service account with **no**
project roles, so a compromised container can't touch the GCP project.
Inputs are size-capped and requests bounded (one instance, 5-minute timeout,
queue of 32) to keep it cheap and responsive.

The portfolio site embeds it at `/grouper-demo` (URL in `src/yourdata.js`).

## Budget kill switch

Cloud Run usage normally stays inside the free tier ($0). If it ever costs
real money, the demo switches itself off:

1. A Cloud Billing budget (**$1**, this project's **Cloud Run** charges
   only) emails at 50% and 100% and publishes to the Pub/Sub topic
   `billing-kill-switch`.
2. The function in `kill-switch/` (`grouper-kill-switch`, runs as
   `grouper-kill-switch@…`, which can administer only the `grouper-demo`
   service) removes public access once cost ≥ budget. Nothing is deleted.

Billing data lags by a few hours, and `--max-instances 1` caps the worst
case at roughly $4–5/day, so any overshoot is a few dollars at most.
Container-image storage (a few cents a month) is outside the budget so it
can't trip the switch; a cleanup policy keeps only the 3 newest images.

**If it trips**, check usage in the billing console, then re-open the demo:

```sh
gcloud run services add-iam-policy-binding grouper-demo --region us-central1 \
  --project grouper-demo-0348 --member=allUsers --role=roles/run.invoker
```

Redeploy the function after editing it:

```sh
cd kill-switch && gcloud functions deploy grouper-kill-switch --gen2 \
  --runtime python312 --region us-central1 --source . --entry-point on_budget \
  --trigger-topic billing-kill-switch --project grouper-demo-0348 \
  --service-account grouper-kill-switch@grouper-demo-0348.iam.gserviceaccount.com \
  --set-env-vars TARGET_PROJECT=grouper-demo-0348,TARGET_REGION=us-central1,TARGET_SERVICE=grouper-demo \
  --max-instances 1 --memory 256Mi --retry
```
