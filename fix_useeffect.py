import os
import re

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    # AdminMessages.tsx
    content = content.replace("useEffect(() => {\n    if (selectedEmp && selectedEmp !== 'broadcast') {\n      await store.markMessagesAsRead('admin', selectedEmp)",
                              "useEffect(() => {\n    if (selectedEmp && selectedEmp !== 'broadcast') {\n      store.markMessagesAsRead('admin', selectedEmp)")
                              
    # EmployeeMessages.tsx
    content = content.replace("useEffect(() => {\n    if (userEmail) {\n      await store.markMessagesAsRead(userEmail, 'admin')\n      await store.markMessagesAsRead('broadcast', 'admin')",
                              "useEffect(() => {\n    if (userEmail) {\n      store.markMessagesAsRead(userEmail, 'admin')\n      store.markMessagesAsRead('broadcast', 'admin')")
    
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
