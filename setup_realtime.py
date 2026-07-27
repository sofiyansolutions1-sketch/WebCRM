filepath = 'src/lib/store.ts'
with open(filepath, 'r') as f:
    content = f.read()

realtime_code = """
  constructor() {
    this.setupRealtime();
  }

  private setupRealtime() {
    supabase
      .channel('public:all')
      .on('postgres_changes', { event: '*', schema: 'public' }, () => {
        this.notify();
      })
      .subscribe();
  }
"""

content = content.replace("class DataStore {\n  private notify() {", 
                          "class DataStore {\n" + realtime_code + "\n  private notify() {")

with open(filepath, 'w') as f:
    f.write(content)

