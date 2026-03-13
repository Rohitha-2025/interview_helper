import csv
import json
from collections import defaultdict

# Read CSV file
csv_file = r'c:\Users\Rohitha Kunuguntla\Downloads\technical_questions_dataset_v3.csv'

questions_by_company = defaultdict(lambda: {"company": "", "total_questions": 0, "questions": []})

with open(csv_file, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        company = row['Company']
        
        # Structure the question
        question_obj = {
            "question": row['Question'],
            "difficulty": row['Difficulty'],
            "input_format": row['Input_Format'],
            "output_format": row['Output_Format'],
            "testcases": [
                {
                    "input": row['TestCase1_Input'],
                    "output": row['TestCase1_Output']
                },
                {
                    "input": row['TestCase2_Input'],
                    "output": row['TestCase2_Output']
                }
            ]
        }
        
        if company not in questions_by_company or not questions_by_company[company]["company"]:
            questions_by_company[company]["company"] = company
        
        questions_by_company[company]["questions"].append(question_obj)

# Update total questions count
for company in questions_by_company:
    questions_by_company[company]["total_questions"] = len(questions_by_company[company]["questions"])

# Convert to regular dict and save as JSON
final_data = dict(questions_by_company)

output_file = r'c:\Users\Rohitha Kunuguntla\OneDrive\project1\elevate-prep-main\public\datasets\technical_questions.json'

with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(final_data, f, indent=2, ensure_ascii=False)

print(f"✅ Conversion complete!")
print(f"Total companies: {len(final_data)}")
for company, data in sorted(final_data.items()):
    print(f"  - {company}: {data['total_questions']} questions")
