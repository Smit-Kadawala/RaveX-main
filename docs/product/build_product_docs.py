from datetime import date
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


OUT_DIR = Path(__file__).resolve().parent
TODAY = date(2026, 7, 16).strftime("%B %d, %Y")

INK = RGBColor(11, 37, 69)
BLUE = RGBColor(46, 116, 181)
BLUE_DARK = RGBColor(31, 77, 120)
MUTED = RGBColor(91, 103, 112)
LIGHT = "F2F4F7"


def set_cell_fill(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_margins(cell, top=80, start=120, bottom=80, end=120):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, v in [("top", top), ("start", start), ("bottom", bottom), ("end", end)]:
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def set_table_width(table, widths):
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    for row in table.rows:
        for idx, width in enumerate(widths):
            row.cells[idx].width = Inches(width)
            set_cell_margins(row.cells[idx])
            row.cells[idx].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def style_document(doc, title_text):
    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.10

    for name, size, color, before, after in [
        ("Heading 1", 16, BLUE, 16, 8),
        ("Heading 2", 13, BLUE, 12, 6),
        ("Heading 3", 12, BLUE_DARK, 8, 4),
    ]:
        style = doc.styles[name]
        style.font.name = "Calibri"
        style.font.size = Pt(size)
        style.font.color.rgb = color
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)

    title = doc.add_paragraph()
    title.paragraph_format.space_after = Pt(3)
    run = title.add_run(title_text)
    run.font.name = "Calibri"
    run.font.size = Pt(24)
    run.font.bold = True
    run.font.color.rgb = INK

    subtitle = doc.add_paragraph()
    subtitle.paragraph_format.space_after = Pt(14)
    sub = subtitle.add_run(f"RaveX product document | Prepared {TODAY}")
    sub.font.name = "Calibri"
    sub.font.size = Pt(10)
    sub.font.color.rgb = MUTED


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(4)
        p.add_run(item)


def add_numbered(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Number")
        p.paragraph_format.space_after = Pt(4)
        p.add_run(item)


def add_table(doc, headers, rows, widths):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    set_table_width(table, widths)
    for idx, header in enumerate(headers):
        cell = table.rows[0].cells[idx]
        set_cell_fill(cell, LIGHT)
        run = cell.paragraphs[0].add_run(header)
        run.bold = True
        run.font.color.rgb = INK
    for row in rows:
        cells = table.add_row().cells
        for idx, value in enumerate(row):
            cells[idx].text = value
            for paragraph in cells[idx].paragraphs:
                paragraph.paragraph_format.space_after = Pt(0)
    set_table_width(table, widths)
    doc.add_paragraph()


def add_kv_table(doc, rows):
    add_table(doc, ["Field", "Definition"], rows, [1.75, 4.55])


def build_mvp():
    doc = Document()
    style_document(doc, "Minimum Viable Product: RaveX")

    doc.add_heading("Product Snapshot", level=1)
    doc.add_paragraph(
        "RaveX is a mobile nightlife discovery and social platform for ravers, electronic music fans, crews, and event organizers. "
        "The MVP should prove that users can discover events, understand the vibe, join scene-specific communities, and build a lightweight identity around their rave history."
    )
    add_kv_table(doc, [
        ("Primary audience", "Nightlife and electronic music fans looking for events, friends, tribes, live moments, and social proof."),
        ("Core promise", "Find the right rave faster, feel the crowd energy before attending, and stay connected to the scene afterward."),
        ("MVP platform", "React Native app for iOS and Android, using the current navigation and screen architecture."),
        ("Current build basis", "Feed, discover/events, tribes, profile/passport, messaging, onboarding, notifications, upload signal, and state screens."),
    ])

    doc.add_heading("MVP Objective", level=1)
    doc.add_paragraph(
        "Launch a usable end-to-end experience that validates whether RaveX can convert nightlife intent into event exploration, social engagement, and repeat app usage."
    )

    doc.add_heading("Must-Have User Journeys", level=1)
    add_numbered(doc, [
        "A new user creates or verifies access, completes onboarding, and sets preferences such as frequencies, event mode, energy level, must-haves, and crew role.",
        "A user lands on the feed, sees event, social, and poll cards, refreshes the feed, and opens an event detail screen.",
        "A user explores nearby or featured events, reviews venue/date/price/energy details, and taps through toward a ticket partner flow.",
        "A user joins or views a tribe, reads discussion activity, and understands how communities map to music genres or scenes.",
        "A user checks their profile/passport to see identity, stats, stamps, and rave history signals.",
        "A user shares or uploads a signal and can see messaging/inbox surfaces that support social loops.",
    ])

    doc.add_heading("In Scope", level=1)
    add_bullets(doc, [
        "Authentication screens: landing, login, register, OTP verification, recovery, and password reset.",
        "Preference onboarding: profile setup, frequencies, event mode, energy dials, must-haves, and crew role.",
        "Main navigation: feed, discover, create/upload, tribes, and profile/passport tabs.",
        "Event discovery: event cards, event details, no-events fallback, location permission, ticket URL handoff, and status labels.",
        "Feed engagement: redesigned event, social, and poll cards; staggered entrance animation; pull-to-refresh; mock data until API integration.",
        "Tribes: tribe list, tribe detail, joined confirmation, and discussion screen.",
        "Profile and passport: user profile, settings, connections, stamps, stamp details, empty state, and first-rave achievement.",
        "Operational states: notifications, network error, maintenance, live event, live stream, and live stream ended screens.",
    ])

    doc.add_heading("Out of Scope for MVP", level=1)
    add_bullets(doc, [
        "Full recommendation engine, AI personalization, advanced content scoring, and production analytics dashboards.",
        "Complete creator/organizer portal, event publishing workflow, payouts, refunds, or ticket inventory management.",
        "Video-first media cards, full moderation tooling, real-time group chat at scale, and advanced tribe governance.",
        "Native payment processing inside RaveX; MVP can hand off to external ticket partners.",
        "Complex loyalty economy beyond visible passport stamps and achievement-style progression.",
    ])

    doc.add_heading("MVP Feature Set", level=1)
    add_table(doc, ["Area", "MVP Requirement", "Success Signal"], [
        ("Onboarding", "Capture user vibe, music preferences, energy level, crowd comfort, and role.", "At least 80% of new testers complete onboarding without support."),
        ("Feed", "Show event, social, and poll cards with clear actions and refreshed content.", "Users can understand what to do on the first screen within 10 seconds."),
        ("Events", "Display core event details: title, venue, city, date, time, price from, attendees, energy, and status.", "Users can decide whether to open ticket flow from details."),
        ("Tribes", "Let users browse, join, and inspect communities tied to genre or scene identity.", "Users can name at least one tribe they would join."),
        ("Passport/Profile", "Represent rave identity through profile stats, stamps, settings, and connections.", "Users see a reason to return after attending or engaging."),
        ("Reliability", "Provide empty, network, maintenance, and permission states.", "Testers are never stranded on a blank or unclear screen."),
    ], [1.15, 3.45, 1.70])

    doc.add_heading("MVP Release Criteria", level=1)
    add_bullets(doc, [
        "Core navigation works across iOS and Android builds.",
        "No critical crashes in onboarding, feed, discover, tribes, profile, or event detail flows.",
        "Mock data can be replaced by API responses without changing the visible product model.",
        "Primary screens include loading, empty, permission, or error handling where relevant.",
        "Feed performance remains smooth enough for repeated scroll, refresh, and card interactions on mid-range devices.",
    ])

    doc.add_heading("Post-MVP Priorities", level=1)
    add_bullets(doc, [
        "Replace mock data with production event, tribe, user, passport, and messaging APIs.",
        "Add missing feed card types: artist, mystery, community, and media cards.",
        "Implement analytics tracking for card views, RSVPs, polls, event opens, ticket taps, joins, uploads, and retention.",
        "Introduce recommendation logic, pagination, image optimization, haptics, and accessibility audits.",
    ])

    doc.save(OUT_DIR / "RaveX_MVP.docx")


def build_prd():
    doc = Document()
    style_document(doc, "Product Requirements Document: RaveX")

    doc.add_heading("1. Overview", level=1)
    doc.add_paragraph(
        "RaveX is a mobile-first nightlife platform built around discovery, social proof, live scene energy, tribes, and personal rave identity. "
        "The current app establishes the product shell, primary navigation, key screens, mock data, and redesigned feed components needed to validate the concept."
    )

    doc.add_heading("2. Problem Statement", level=1)
    doc.add_paragraph(
        "Ravers often discover events through scattered channels: social posts, friend groups, ticket links, promoters, and venue pages. "
        "This makes it hard to compare vibe, crowd, timing, price, and social context. RaveX should consolidate that decision journey into a fast, emotionally rich app experience."
    )

    doc.add_heading("3. Goals and Non-Goals", level=1)
    add_table(doc, ["Goals", "Non-Goals"], [
        ("Help users find relevant electronic music events and understand crowd energy quickly.", "Build a complete ticketing marketplace in the first release."),
        ("Create social loops through feed cards, tribes, signals, messaging, and passport identity.", "Replace all external social platforms or event promoter tools immediately."),
        ("Validate preference-led personalization through onboarding and mock-to-real data models.", "Ship advanced AI recommendations before basic usage data exists."),
        ("Provide reliable mobile flows for discovery, event details, community, and profile.", "Launch web, desktop, or organizer admin surfaces as part of MVP."),
    ], [3.15, 3.15])

    doc.add_heading("4. Target Users", level=1)
    add_bullets(doc, [
        "Event seekers: users looking for upcoming raves, festivals, warehouse events, and club nights.",
        "Scene regulars: users who care about genre, energy, crowd quality, friends attending, and social status.",
        "Crews: small groups coordinating where to go and which communities to follow.",
        "Explorers: newer users who need guidance through preferences, tribes, and approachable discovery.",
        "Promoter-adjacent stakeholders: future users who benefit from better event discovery and social amplification.",
    ])

    doc.add_heading("5. Product Requirements", level=1)
    add_table(doc, ["Req", "Details"], [
        ("R1 / P0", "Users can authenticate through landing, login, register, OTP, recovery, and new password flows."),
        ("R2 / P0", "Users can complete onboarding with profile, frequencies, event mode, energy, must-haves, and crew role."),
        ("R3 / P0", "Users can browse a feed with event, social, and poll content using the current card model."),
        ("R4 / P0", "Users can discover events and view details with venue, city, date, time, price, attendees, energy, and status."),
        ("R5 / P1", "Users can access tribes, tribe details, join confirmation, and discussions."),
        ("R6 / P1", "Users can view profile, settings, connections, passport stamps, stamp details, and achievements."),
        ("R7 / P1", "Users can upload/share a signal and access notification and messaging surfaces."),
        ("R8 / P0", "The app handles location permission, notification permission, empty, network error, and maintenance states."),
        ("R9 / P1", "The redesigned feed supports staggered card entrance and pull-to-refresh."),
        ("R10 / P0", "The architecture supports replacing mock data with API-backed services without rewriting screens."),
    ], [1.15, 5.15])

    doc.add_heading("6. User Experience Requirements", level=1)
    add_bullets(doc, [
        "The first screen after login should immediately communicate what is happening in the scene and where to tap next.",
        "Event cards must show enough information to make a quick attend, save, or inspect decision.",
        "Tribe experiences should feel community-led and genre-specific, not generic forum screens.",
        "Passport/profile should reinforce identity, history, credibility, and progression.",
        "Visual language should remain dark, neon, energetic, and music-scene appropriate while preserving readability.",
    ])

    doc.add_heading("7. Functional Flow", level=1)
    add_numbered(doc, [
        "Entry: landing, login/register, OTP verification, optional recovery, then app initialization.",
        "Onboarding: profile setup, genre/frequency selection, event mode, energy dials, must-haves, and crew role.",
        "Home: feed tab shows signals, event cards, polls, and social activity.",
        "Discovery: user opens discover hub, event detail, no-events fallback, and ticket handoff.",
        "Community: user browses tribes, opens tribe details, joins, and reads discussion.",
        "Identity: user visits profile/passport, sees connections, settings, stamps, and achievements.",
        "Support states: permissions, notifications, network error, maintenance, live event, and stream outcomes.",
    ])

    doc.add_heading("8. Data Model", level=1)
    add_table(doc, ["Entity", "Key Fields", "Purpose"], [
        ("UserProfile", "handle, display name, avatar, bio, location, followers, events, tribes, stamps, verified", "Profile, social identity, and credibility."),
        ("Signal", "author, tag, title, body, image, likes, comments, live", "Feed and social sharing content."),
        ("EventItem", "title, city, venue, date, time, status, price, attendees, energy, ticketUrl", "Event discovery and decision-making."),
        ("Tribe", "name, genre, members, activeScore, joined, icon, color, newPosts, status", "Community discovery and scene grouping."),
        ("PassportStamp", "title, subtitle, year, rarity, image, locked", "Identity progression and event history."),
        ("MessageThread", "name, preview, avatar, time, unread, active, verified", "Social communication and retention loop."),
    ], [1.15, 3.65, 1.50])

    doc.add_heading("9. Success Metrics", level=1)
    add_bullets(doc, [
        "Activation: onboarding completion rate and first event detail open.",
        "Engagement: feed scroll depth, pull-to-refresh usage, poll votes, social card actions, and signal uploads.",
        "Discovery intent: event detail opens, ticket partner taps, saves or RSVP actions when implemented.",
        "Community: tribe detail opens, joins, discussion views, and return visits through tribe notifications.",
        "Retention: D1/D7 return rate, passport views, messaging opens, and notification opt-in rate.",
        "Reliability: crash-free sessions, network error recovery, load times, and blank-state incidence.",
    ])

    doc.add_heading("10. Technical Requirements", level=1)
    add_bullets(doc, [
        "React Native 0.85.3 with TypeScript and React Navigation native stack plus bottom tabs.",
        "Zustand for lightweight app/onboarding state and React Query available for API integration.",
        "Reusable component system including screen wrappers, neon buttons, glass cards, state screens, sliders, pills, and feed cards.",
        "Feature data currently represented through typed mock modules and ready to map into service responses.",
        "Android and iOS native projects maintained in-repo with existing build scripts.",
    ])

    doc.add_heading("11. Risks and Open Questions", level=1)
    add_bullets(doc, [
        "Event supply: the product needs reliable event data and imagery to avoid feeling static.",
        "Trust and moderation: social signals, tribes, uploads, and discussions require moderation policy before broader launch.",
        "Ticketing: external handoff is acceptable for MVP, but conversion tracking and partner reliability must be defined.",
        "Personalization: preference capture exists, but recommendation logic and feedback loops remain future work.",
        "Performance: feed animations, images, and long lists need optimization before production scale.",
    ])

    doc.add_heading("12. Launch Readiness Checklist", level=1)
    add_bullets(doc, [
        "Replace mock data with API-backed events, tribes, users, passport stamps, and messages.",
        "Add analytics instrumentation for the success metrics listed above.",
        "Verify accessibility labels, reduced motion support, color contrast, and screen-reader behavior.",
        "Add error boundaries, retries, loading states, and empty states to all network-backed screens.",
        "Run iOS and Android smoke tests for onboarding, feed, event detail, tribe, passport/profile, upload, and messaging flows.",
    ])

    doc.save(OUT_DIR / "RaveX_PRD.docx")


def build_srs():
    doc = Document()
    style_document(doc, "Software Requirements Specification: RaveX")

    doc.add_heading("1. Introduction", level=1)
    doc.add_paragraph("1.1 Purpose")
    doc.add_paragraph("This Software Requirements Specification (SRS) documents the technical and functional requirements for RaveX, a mobile nightlife discovery and social platform. It serves as a guide for developers, QA, and product managers to ensure the app meets the technical standards and functional needs outlined in the PRD.")

    doc.add_paragraph("1.2 Scope")
    doc.add_paragraph("The SRS covers the MVP release of the RaveX mobile application for iOS and Android, focusing on event discovery, social features (tribes, feed), and user identity (passport). It includes UI/UX flows, data models, API integrations, and non-functional requirements. Out of scope: ticketing marketplace, web app, and advanced AI recommendations.")

    doc.add_heading("2. Overall Description", level=1)
    doc.add_paragraph("2.1 Product Perspective")
    doc.add_paragraph("RaveX is a standalone mobile application built using React Native. It interfaces with an external backend API (to be implemented) for data persistence, authentication, and external ticket partners for purchases.")
    
    doc.add_paragraph("2.2 User Characteristics")
    add_bullets(doc, [
        "Event Seekers: High intent to discover and attend events.",
        "Scene Regulars: High engagement with tribes, social feeds, and identity/passport features."
    ])

    doc.add_paragraph("2.3 Operating Environment")
    add_bullets(doc, [
        "OS: iOS 14.0+ and Android 8.0+",
        "Hardware: Mid-to-high end smartphones.",
        "Network: Requires active internet connection, with offline states managed gracefully."
    ])

    doc.add_heading("3. Functional Requirements", level=1)
    add_table(doc, ["Feature", "Description", "Priority"], [
        ("FR-1: Authentication", "Users must be able to register and login via email/OTP. Includes password recovery.", "High"),
        ("FR-2: Onboarding", "App must collect user preferences (genres, event mode, energy levels) during first launch.", "High"),
        ("FR-3: Feed", "App must display a feed containing Event, Social, and Poll cards with pull-to-refresh.", "High"),
        ("FR-4: Event Discovery", "Users must be able to view detailed event info (venue, date, price, energy) and tap external ticket links.", "High"),
        ("FR-5: Tribes", "Users must be able to browse, join, and view discussions within Tribes.", "Medium"),
        ("FR-6: Passport/Identity", "App must display user profile, stats, connections, and earned stamps.", "Medium"),
        ("FR-7: Signals", "Users must be able to upload a 'signal' (post/image) to the feed.", "Medium"),
    ], [1.5, 4.0, 0.8])

    doc.add_heading("4. External Interface Requirements", level=1)
    add_bullets(doc, [
        "User Interfaces: Built with React Native, utilizing safe areas, custom fonts (Calibri/System), and a dark/neon theme.",
        "Hardware Interfaces: GPS for location-based event discovery. Camera/Gallery for profile pictures and signal uploads.",
        "Software Interfaces: External API for backend services (REST/GraphQL). External ticketing platforms (via deep links or in-app browser).",
        "Communications Interfaces: HTTPS for all network requests. WebSockets for real-time messaging/notifications (future phase)."
    ])

    doc.add_heading("5. Non-Functional Requirements", level=1)
    add_table(doc, ["Category", "Requirement"], [
        ("Performance", "App should launch in under 2 seconds. Feed scroll must maintain 60 FPS on mid-range devices."),
        ("Reliability", "Crash-free session rate must exceed 99%. Graceful handling of network loss (offline state UI)."),
        ("Security", "Auth tokens must be stored securely (Keychain/Keystore). All API traffic must be over TLS 1.2+."),
        ("Maintainability", "Codebase must follow ESLint/Prettier rules defined in repo. Uses Zustand for state management."),
        ("Scalability", "Architecture must support transitioning from mock data to paginated API responses seamlessly.")
    ], [1.5, 4.8])

    doc.add_heading("6. System Architecture", level=1)
    add_bullets(doc, [
        "Frontend: React Native (0.85.3), TypeScript, React Navigation (native-stack, bottom-tabs).",
        "State Management: Zustand for global state, React Query for server state (once API is connected).",
        "Styling: StyleSheet API with custom glassmorphism, neon accents, and staggered animations.",
        "Mocking Layer: Mock modules for events, tribes, and users to enable UI development independently of backend."
    ])

    doc.save(OUT_DIR / "RaveX_SRS.docx")


if __name__ == "__main__":
    build_mvp()
    build_prd()
    build_srs()
