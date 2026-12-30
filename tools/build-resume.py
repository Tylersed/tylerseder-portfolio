"""Build the compact downloadable résumé. Requires reportlab (pip install reportlab)."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
c = canvas.Canvas(str(ROOT / "Tyler-Seder-Resume.pdf"), pagesize=letter)
c.setTitle("Tyler Seder | Cybersecurity and Technology Architecture")
c.setAuthor("Tyler Seder")
ink, muted, accent = "#25251f", "#514d43", "#81502c"
width = 516
y = 748

def line(text, size=10, font="Helvetica", color=ink, x=48):
    global y
    c.setFont(font, size)
    c.setFillColor(HexColor(color))
    c.drawString(x, y, text)
    y -= size * 1.35

def paragraph(text, size=10, indent=0):
    global y
    style = ParagraphStyle("body", fontName="Helvetica", fontSize=size,
                           leading=size * 1.38, textColor=HexColor(muted))
    item = Paragraph(escape(text), style)
    _, h = item.wrap(width-indent, 700)
    item.drawOn(c, 48+indent, y-h+3)
    y -= h+4

def section(title):
    global y
    y -= 9
    c.setStrokeColor(HexColor("#c8b8a4"))
    c.line(48,y,564,y)
    y -= 17
    line(title.upper(), 10, "Helvetica-Bold", accent)

def heading(title, detail):
    global y
    line(title, 11, "Helvetica-Bold")
    line(detail, 9, "Helvetica", accent)

line("Tyler Seder", 30, "Helvetica-Bold")
line("CYBERSECURITY  /  CLOUD  /  TECHNOLOGY ARCHITECTURE", 10, "Helvetica-Bold", accent)
line("Alpharetta, Georgia  |  tylerseder12@gmail.com  |  tylerseder.com", 9, "Helvetica", muted)
c.linkURL("https://tylerseder.com/", (48,y,410,y+15), relative=0, thickness=0)
y -= 4
paragraph("Technology Experience Architect leading internal IT and security at Peachtree Town & Country. Experience spans identity, network operations and cloud-connected internal applications.")
section("Experience")
heading("Peachtree Town & Country", "Technology Experience Architect  |  Jan 2026 - Present")
for text in [
    "Lead internal IT and security operations across Microsoft 365, Entra ID, devices, networks and business applications.",
    "Design and maintain internal scheduling and advisor resource applications, including cloud hosting and Microsoft Graph integrations.",
    "Coordinate connectivity, wireless access and vendor support, including failover planning and verification.",
    "Manage identity lifecycle, email security, authentication, DNS and phishing response workflows. Document approvals and procedures."
]:
    paragraph("- " + text, 9.5, 8)
line("Technology Experience Specialist  |  Sep 2025 - Jan 2026", 9, "Helvetica-Bold", accent)
paragraph("Supported staff and advisors, configured business application access and documented onboarding.", 9.5)
line("Marlow's Tavern  |  Food Server  |  Dec 2024 - Nov 2025", 9, "Helvetica-Bold")
line("Classic Subaru of Atlanta  |  Automotive Technician  |  Dec 2023 - Nov 2024", 9, "Helvetica-Bold")
section("Selected work")
for title,body in [
    ("Signal Desk / Security Labs", "Built browser-based alert triage, access audit and SHA-256 file comparison exercises using fictional data and local processing."),
    ("Microsoft 365 Operations", "Administer identity, Exchange Online, shared resources, authentication and documented access lifecycle workflows."),
    ("Peachtree Booking Desk", "Built a scheduling platform for room reservations, training registration, waitlists, reminders and attendance tracking.")
]:
    line(title, 10, "Helvetica-Bold")
    paragraph(body, 9.5)
section("Competitive cybersecurity")
paragraph("Hack The Box Cyber Apocalypse 2026: captained a two-person team to 192nd of 6,743 teams (top 3%). Captured 115 of 123 team flags.", 9.5)
section("Education & certification")
paragraph("Lanier Technical College | AAS Cybersecurity | Summer 2026 | GPA 3.71", 9.5)
paragraph("TestOut Ethical Hacker Pro | 2026", 9.5)
section("Technical skills")
paragraph("Microsoft 365, Entra ID, Azure, Exchange Online, Google Workspace, PowerShell, Microsoft Graph, DNS, FortiGate, UniFi, Linux, Wireshark, Python, JavaScript, GitHub", 9.5)
if y < 32:
    raise RuntimeError(f"Résumé exceeds one page: {y}")
c.showPage()
c.save()
