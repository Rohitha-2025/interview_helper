import csv
import json
from collections import defaultdict

# Read the CSV file
csv_file = r"C:\Users\Rohitha Kunuguntla\Downloads\final_unique_hard_dataset.csv"
data = defaultdict(list)

with open(csv_file, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        company = row['Company'].strip()
        
        # Get the options and answer
        options = [row['Option1'], row['Option2'], row['Option3'], row['Option4']]
        answer_value = row['Answer'].strip()
        
        # Find the index of the correct answer
        try:
            answer_index = options.index(answer_value)
        except ValueError:
            # If exact match not found, default to 0
            answer_index = 0
        
        question = {
            'q': row['Question'],
            'options': options,
            'answer': answer_index
        }
        data[company].append(question)

# Organize by company - take first 20 questions per company
result = {}
for company, questions in sorted(data.items()):
    # Limit to 20 questions per company
    result[company] = {
        'questions': questions[:20]
    }

# Save to JSON
output_file = r"elevate-prep-main/public/datasets/aptitude_questions.json"
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(result, f, indent=2, ensure_ascii=False)

# Count statistics
total_companies = len(result)
total_questions = sum(len(v['questions']) for v in result.values())
print(f"✓ Converted dataset successfully!")
print(f"  Companies: {total_companies}")
print(f"  Total questions: {total_questions}")
print(f"  Output: {output_file}")
print(f"\nCompanies included: {', '.join(sorted(result.keys())[:15])}...")
