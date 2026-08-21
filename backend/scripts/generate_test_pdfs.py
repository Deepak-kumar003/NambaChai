import os
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter

def create_hcg_pdf(filepath):
    c = canvas.Canvas(filepath, pagesize=letter)
    c.drawString(50, 750, "DRLOGY PATHOLOGY LAB")
    c.drawString(50, 730, "Yashvi M. Patel - Age: 21 Years - Sex: Female")
    c.drawString(50, 710, "Investigation Result Reference Value Unit")
    # This is the actual biomarker line
    c.drawString(50, 690, "HCG, BETA, TOTAL, SERUM 60.50 Very High < 5.00 mIU/mL")
    c.drawString(50, 670, "Note: Consistently elevated HCG levels may be due to...")
    c.drawString(50, 650, "Beta HCG levels rise geometrically...")
    c.showPage()
    c.save()

def create_comprehensive_pdf(filepath):
    c = canvas.Canvas(filepath, pagesize=letter)
    # Page 1
    c.drawString(50, 750, "1mg Labs - Comprehensive Full Body Checkup")
    c.drawString(50, 730, "Name: Kishore Kumar Age/Gender: 41 Y/Male")
    c.drawString(50, 710, "Hemoglobin 16.3 g/dL 13.0-17.0")
    c.drawString(50, 690, "RBC 5.69 mili/cu.mm 4.5 - 5.5")
    c.showPage()
    
    # Page 2 (Prose/ESR)
    c.drawString(50, 750, "Erythrocyte Sedimentation Rate 8 mm/hour <=10")
    c.drawString(50, 730, "ESR measurement by the conventional method of Westergren...")
    c.drawString(50, 710, "provides an index of progress of the disease and is widely used in clinical practice...")
    c.showPage()

    # Page 3 (Microalbumin)
    c.drawString(50, 750, "Microalbumin 7.30 mg/L < 20")
    c.drawString(50, 730, "Urinary Creatinine 1.44 g/L 0.2 - 3.7")
    c.showPage()

    # Page 4 (Lipid Profile)
    c.drawString(50, 750, "Cholesterol 184 mg/dl Desirable <200")
    c.drawString(50, 730, "Triglycerides 74 mg/dl Normal: < 150")
    c.drawString(50, 710, "LDL Cholesterol 110 mg/dl Desirable: <100") # using 110 per mockup
    c.drawString(50, 690, "In all adults (>=20 years of age), a fasting lipoprotein profile should be obtained...")
    c.showPage()

    # Page 5 (Marketing / Empty)
    c.drawString(50, 750, "Why Do Preventive Test?")
    c.drawString(50, 730, "Reality Check: 60% deaths are due to preventable diseases.")
    c.drawString(50, 710, "Average cost per case of hospitalisation in urban India is 26,455")
    c.showPage()
    c.save()

if __name__ == "__main__":
    os.makedirs("test_data", exist_ok=True)
    create_hcg_pdf("test_data/hcg.pdf")
    create_comprehensive_pdf("test_data/comprehensive.pdf")
    print("Test PDFs created in test_data/")
