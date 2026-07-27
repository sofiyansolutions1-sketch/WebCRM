import os

filepath = 'src/components/layout/AppLayout.tsx'
with open(filepath, 'r') as f:
    content = f.read()

content = content.replace("supabase.auth.getUser().then(({ data }) => {", "supabase.auth.getUser().then(async ({ data }) => {")
content = content.replace("const emp = await store.getEmployees().find(e => e.email === data.user.email);", 
                          "const emps = await store.getEmployees();\n          const emp = emps.find(e => e.email === data.user.email);")
content = content.replace("updateUnreadCount(data.user.email, role)", "await updateUnreadCount(data.user.email, role)")

with open(filepath, 'w') as f:
    f.write(content)

