# Krishna Abhishek App

## Current State
New project with no existing code.

## Requested Changes (Diff)

### Add
- A devotional web app dedicated to Lord Krishna's Abhishek (sacred bathing/anointing ritual)
- Home page with Krishna's name, devotional imagery, and welcome message
- Abhishek ritual section describing the significance and steps of the ritual
- Interactive Abhishek experience: users can "offer" virtual abhishek items (milk, honey, flowers, etc.)
- Devotional quotes and mantras related to Krishna
- Counter tracking total abhishek offerings made
- A prayer/devotional message section where users can submit and view prayers

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend (Motoko):
   - Store total abhishek offering count per type (milk, honey, ghee, flowers, curd, water)
   - Store user-submitted prayers/messages
   - Functions: recordOffering(type), getOfferingCounts, addPrayer(message), getPrayers

2. Frontend (React):
   - Landing page with Krishna imagery, title "Krishna Abhishek", and devotional intro
   - Abhishek ritual section with 6 virtual offering buttons (milk, honey, ghee, flowers, curd, sacred water)
   - Animated offering effect when user clicks
   - Live offering count display
   - Mantras/shlokas section with famous Krishna mantras
   - Prayer/devotion wall where users can submit and browse messages
   - Warm, devotional color scheme (saffron, gold, deep purple, cream)
