# 5-Minute Presentation Walkthrough (`DEMO_SCRIPT.md`)

1. **Residences (0:00 – 0:45)**
   - Start on `http://localhost:3000`. Show the editorial luxury residence showcase (`The Aurelia Twilight Villa`, `Sovereign Skyline Penthouse`, etc.) with **Intent heat** and **Match %** badges.
   - Click **Demo Mode** (top right) at any time for a scripted end-to-end walkthrough, or walk through manually below.

2. **Executive Overview & Real-Time Stream (0:45 – 1:45)**
   - Open **Overview**. Point out the 4 live KPIs (`400` Active Clients, Priority Buyers, Conversion Rate, Average Intent), **Priority Radar** with live SLA countdown timers, Conversion Funnel, and Score Distribution.
   - Click **Simulate Client Event** (or toggle **Auto Live Stream**) to trigger a real-time WebSocket score update and Priority Buyer toast notification.

3. **Client Directory & Dossier (1:45 – 2:45)**
   - Open **Client Directory**. Filter by tier/city/source and sort.
   - Click a Hot client to open the side drawer: show **Score Trajectory** line chart, **Why This Score?** horizontal SHAP bars, **Generate Client Brief** → **Download PDF**, and **Brief ZYRA**.

4. **Acquisition & A/B Experiment (2:45 – 3:30)**
   - Open **Acquisition**. Show Source Performance (Referral highest, Social lowest), Prioritised Follow-Up Queue, and stage persistence on the Kanban board.
   - Switch to **Experiments (A/B)** to show ZYRA follow-up (`20.5%`) vs Manual follow-up (`11.5%`, `+78.3% uplift`, `p = 0.014`).

5. **Concierge Studio, ZYRA & Compliance (3:30 – 5:00)**
   - Open **Concierge Studio** and click **Run 5-Agent Crew** to watch `Scout → Concierge → Match → Compliance → Scheduler` execute step by step with a viewing confirmation.
   - Open **ZYRA** (bottom right), ask *"Malabar Hill mein koi villa hai?"* (Hinglish + inline property cards + voice mic/speaker).
   - Open **Compliance**, test `"Guarantee me 20% returns on this Worli penthouse"` in the Guardrail Console to show automatic blocking and safe rewriting, plus PII redaction and the 30-scenario evaluation table.
