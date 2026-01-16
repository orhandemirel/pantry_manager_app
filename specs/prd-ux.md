File 1: UX_Requirements_Sentinel_Pantry.md
UX Design Requirements: Sentinel Pantry MVP
1. Design Philosophy
The user is often in a "utility-first" mindset—either stocking a large quantity of items (high friction) or looking for specific food in a low-light/stressful environment. The UI must be high-contrast, minimal-tap, and offline-accessible.
2. Key User Flows
A. The "High-Speed Stock-Up" (Bulk Entry)
The Problem: Entering 50 items from a grocery run is tedious.
The Solution: Continuous Scan Mode.
UX Flow:
User opens camera; a bounding box identifies barcodes in real-time.
Upon a successful scan, a "Quick-Action Drawer" slides up from the bottom.
Fields: Large + / - counter for Quantity, and a "Date Scroller."
Multi-Lot Support: A button for "Add Another Date for this Item." This allows the user to scan the same barcode but assign different quantities to different dates without leaving the screen.
Confirmation: A haptic "click" and a brief visual green flash to confirm the item is added while the camera remains active.
B. The "First-In, First-Out" (Rotation) Consumption
The Problem: Users don't know which physical can to grab.
The Solution: Visual Guidance.
UX Flow:
User searches for "Tomato Soup."
The app displays the total count but highlights the Specific Lot that expires soonest.
A "Consume" button allows the user to tap once to remove that specific item from the oldest lot.
3. Information Architecture & Screens
Dashboard: A "Pantry Health" overview. Visual gauges showing "Days of Food" and a red badge for "Expired/Expiring Soon."
The Larder (Inventory): Filterable by category (Protein, Grain, Water) and Location (Basement, Garage).
The Scanner: The primary utility tool. Must include a toggle for "Flashlight" for dark pantries.
4. Visual Standards
Color Palette: High contrast. Use Red (Expired), Amber (Expires < 90 days), and Green (Stable).
Typography: Large, legible sans-serif fonts. Avoid thin weights that are hard to read on low-brightness screens.
Accessibility: Large touch targets (minimum 44x44px) for use when the user is moving boxes or wearing gloves.
File 2: PRD_Sentinel_Pantry_MVP.md
Product Requirements Document (PRD): Sentinel Pantry
1. Executive Summary
Sentinel Pantry is a mobile-first inventory solution for emergency preparedness. It focuses on solving the "expired food waste" problem through barcode scanning, multi-lot expiration tracking, and proactive rotation alerts.
2. Target Audience
Preppers/Homesteaders: Managing 1–12 months of food.
Large Families: Buying in bulk to manage rising costs.
Emergency Managers: Tracking supplies for community or family disaster kits.
3. Functional Requirements
3.1 Barcode & Data Management
[FR.1] Global UPC Integration: The app must query an external database (e.g., Open Food Facts) to auto-populate Item Name, Brand, and Category.
[FR.2] Manual Entry Fallback: Users must be able to manually create an item (e.g., for "Mylar bags of rice" without barcodes).
[FR.3] Parent-Child Lot Logic: * Parent: The Product (e.g., "Brand X Tuna").
Child: The Lot (e.g., "6 cans expiring 12/2027" and "12 cans expiring 05/2028").
3.2 Inventory Logic
[FR.4] Location Tagging: Every lot must be assigned a physical location (e.g., "Shelf A").
[FR.5] Unit Selection: Support for "Count" (cans), "Weight" (lbs/kg), or "Volume" (gallons/liters).
3.3 Notifications & Alerts
[FR.6] Proactive Rotation: Push notifications triggered at 90, 60, and 30 days before expiration.
[FR.7] Weekly Digest: A summary of "Items to consume this week" to ensure the FIFO (First-In, First-Out) method.
4. Technical & Non-Functional Requirements
[NFR.1] Offline-First: All inventory data must be stored in a local SQLite database. Sync to the cloud should be a background task when Wi-Fi is available.
[NFR.2] Data Portability: Users must be able to export their entire inventory to CSV/Excel (essential for "grid-down" physical backups).
[NFR.3] Performance: Barcode detection must initiate and resolve in under 1.5 seconds.
5. Success Metrics
Onboarding Success: % of users who scan their first 10 items within 24 hours of download.
Reduction in Waste: Number of items marked as "Consumed" vs. "Discarded" (tracked via a 6-month cohort).
Database Accuracy: % of barcodes successfully matched without manual name entry.
6. Logic Formulas (For Devs)
To calculate the "Survival Horizon" (how many days of food the user has), the app will use:


$$D = \frac{\sum (C_{item} \times Q_{item})}{C_{daily}}$$

Where:
$D$ = Days of food remaining.
$C_{item}$ = Calories per item.
$Q_{item}$ = Total quantity of item.
$C_{daily}$ = User-defined daily calorie goal (default: 2000).
