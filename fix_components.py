import os
import re

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    # Generic fix for loadData = () => { ... } to loadData = async () => { ... }
    content = content.replace("const loadData = () => {", "const loadData = async () => {")

    # Replace specific synchronous store calls
    # store.getEmployees()
    content = re.sub(r'store\.getEmployees\(\)', 'await store.getEmployees()', content)
    # store.getLeads()
    content = re.sub(r'store\.getLeads\(\)', 'await store.getLeads()', content)
    # store.getWithdrawalRequests()
    content = re.sub(r'store\.getWithdrawalRequests\(\)', 'await store.getWithdrawalRequests()', content)
    # store.getMessages()
    content = re.sub(r'store\.getMessages\(\)', 'await store.getMessages()', content)
    # store.getPortfolioItems()
    content = re.sub(r'store\.getPortfolioItems\(\)', 'await store.getPortfolioItems()', content)
    
    # other mutations
    content = re.sub(r'store\.updateEmployee\(', 'await store.updateEmployee(', content)
    content = re.sub(r'store\.updateLead\(', 'await store.updateLead(', content)
    content = re.sub(r'store\.requestWithdrawal\(', 'await store.requestWithdrawal(', content)
    content = re.sub(r'store\.markMessagesAsRead\(', 'await store.markMessagesAsRead(', content)
    content = re.sub(r'store\.sendMessage\(', 'await store.sendMessage(', content)
    content = re.sub(r'store\.addPortfolioItem\(', 'await store.addPortfolioItem(', content)
    content = re.sub(r'store\.deletePortfolioItem\(', 'await store.deletePortfolioItem(', content)
    content = re.sub(r'store\.updateWithdrawalStatus\(', 'await store.updateWithdrawalStatus(', content)
    content = re.sub(r'store\.addLeads\(', 'await store.addLeads(', content)
    content = re.sub(r'store\.assignLeads\(', 'await store.assignLeads(', content)
    
    with open(filepath, 'w') as f:
        f.write(content)

src_dir = 'src'
for root, dirs, files in os.walk(src_dir):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            if file != 'store.ts':
                filepath = os.path.join(root, file)
                process_file(filepath)
print("Done fixing files")
