import json

# Load data
with open('backend/data_ops.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# Get unique sales_itemtype values
itemtypes = set()
for item in data:
    itemtype = item.get('sales_itemtype', '')
    if itemtype:
        itemtypes.add(itemtype)

# Print sorted list
print("Unique Sales Item Types:")
print("=" * 50)
for itemtype in sorted(itemtypes):
    count = sum(1 for item in data if item.get('sales_itemtype') == itemtype)
    print(f"{itemtype}: {count} records")
