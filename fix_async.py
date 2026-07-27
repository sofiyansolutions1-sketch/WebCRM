import os
import re

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    # handleSaveCRM = (e: React.FormEvent) => {
    content = re.sub(r'const (handle\w+) = \((.*?)\) => {', r'const \1 = async (\2) => {', content)
    # also for onSubmit={() => ... }
    # wait, this could break a lot of things. Let's just target known handlers that I can grep.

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
