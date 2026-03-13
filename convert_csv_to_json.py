import csv
import json
from collections import defaultdict

# Read the CSV file
csv_path = r"c:\Users\Rohitha Kunuguntla\Downloads\final_unique_hard_dataset.csv"
output_path = r"c:\Users\Rohitha Kunuguntla\OneDrive\project1\elevate-prep-main\public\datasets\aptitude_questions.json"

companies_data = defaultdict(list)

try:
    with open(csv_path, 'r', encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)
        
        for row in reader:
            company = row['Company'].strip()
            
            # Skip header row if it appears again
            if company == 'Company' or not company:
                continue
                
            # Create question object
            question = {
                "q": row['Question'].strip(),
                "options": [
                    row['Option1'].strip(),
                    row['Option2'].strip(),
                    row['Option3'].strip(),
                    row['Option4'].strip()
                ]
            }
            
            # Find the index of the correct answer
            answer_str = row['Answer'].strip()
            try:
                # Try to find which option matches the answer
                answer_options = [
                    row['Option1'].strip(),
                    row['Option2'].strip(),
                    row['Option3'].strip(),
                    row['Option4'].strip()
                ]
                # Find exact match or numeric match
                answer_index = -1
                for idx, opt in enumerate(answer_options):
                    if opt == answer_str:
                        answer_index = idx
                        break
                
                # If no exact match, try numeric comparison
                if answer_index == -1:
                    try:
                        answer_num = float(answer_str)
                        for idx, opt in enumerate(answer_options):
                            try:
                                if abs(float(opt) - answer_num) < 0.0001:
                                    answer_index = idx
                                    break
                            except ValueError:
                                pass
                    except ValueError:
                        pass
                
                question["answer"] = answer_index if answer_index != -1 else 0
                
            except Exception as e:
                print(f"Error processing answer for question: {row['Question'][:50]}... Error: {e}")
                question["answer"] = 0
            
            companies_data[company].append(question)
    
    # Convert to JSON format
    final_data = {}
    for company, questions in sorted(companies_data.items()):
        final_data[company] = {
            "company": company,
            "total_questions": len(questions),
            "questions": questions
        }
    
    # Save to JSON file
    with open(output_path, 'w', encoding='utf-8') as jsonfile:
        json.dump(final_data, jsonfile, indent=2, ensure_ascii=False)
    
    print(f"✅ Conversion complete!")
    print(f"📊 Statistics:")
    for company in sorted(final_data.keys()):
        print(f"  {company}: {final_data[company]['total_questions']} questions")
    print(f"\n💾 Saved to: {output_path}")
    
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
