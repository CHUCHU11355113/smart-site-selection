# ProductModal Refactoring Notes

## Current State (Screenshot taken 2026-01-05)

The ProductModal is currently showing yellow dashed borders for all options, which is NOT matching the Meituan reference design.

### Issues to Fix:

1. **Border Color**: Currently using yellow dashed borders (`border-yellow-400 border-dashed`), should be:
   - **Selected items**: Solid orange border (`border-orange-500 border-2`)
   - **Unselected items**: Light gray border (`border-gray-200`)

2. **Bottom Summary Section**: Missing the "已选规格" summary that shows selected options in a compact format

3. **Bottom Bar Layout**: Currently shows "-" and "+" buttons, but needs:
   - Left side: Price display (¥28.00)
   - Right side: Yellow +/- quantity buttons with count in between

4. **Visual Hierarchy**: Need to make selected items more prominent with orange accent color (#FF6600 or similar)

## Meituan Reference Design:

- Orange border for selected items (clear visual feedback)
- Bottom summary showing "已选规格: 中杯、标准冰、标准糖"
- Price on left, quantity controls on right
- Clean, minimalist design with clear visual hierarchy

## Next Steps:

1. Update ProductModal component to use orange borders for selected items
2. Add bottom summary section showing selected specs
3. Reposition bottom bar: price left, quantity controls right
4. Test with multiple products to ensure consistency
