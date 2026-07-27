import re

filepath = 'src/lib/store.ts'
with open(filepath, 'r') as f:
    content = f.read()

# Replace getPortfolioItems
get_replacement = """
  async getPortfolioItems(): Promise<PortfolioItem[]> {
    const { data: items } = await supabase.from('portfolio_items').select('*').order('created_at', { ascending: false });
    
    if (!items) return [];
    
    return items.map(item => ({
      id: item.id,
      title: item.title,
      description: item.description,
      createdAt: item.created_at,
      files: item.files || []
    }));
  }
"""

content = re.sub(r"async getPortfolioItems.*?return items\.map.*?\}\);[\s]*\}", get_replacement.strip(), content, flags=re.DOTALL)


# Replace addPortfolioItem
add_replacement = """
  async addPortfolioItem(item: Omit<PortfolioItem, 'id' | 'createdAt'>) {
    await supabase.from('portfolio_items').insert([{
      title: item.title,
      description: item.description,
      files: item.files
    }]);
    this.notify();
  }
"""
content = re.sub(r"async addPortfolioItem.*?this\.notify\(\);[\s]*\}", add_replacement.strip(), content, flags=re.DOTALL)

with open(filepath, 'w') as f:
    f.write(content)

