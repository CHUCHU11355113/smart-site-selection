import * as db from './server/db.js';

const products = await db.getProducts();
console.log('Total products:', products.length);

if (products.length > 0) {
  const product = products[0];
  console.log('\nFirst Product:', product.names.en);
  console.log('Product ID:', product.id);
  
  const sizes = await db.getProductSizes(product.id);
  console.log('\nSizes:');
  sizes.forEach(s => {
    console.log(`  - ${s.names.en}: ¥${s.price}`);
  });
  
  const specGroups = await db.getSpecificationGroups();
  console.log('\nSpecification Groups:', specGroups.length);
  
  if (specGroups.length > 0) {
    const toppingsGroup = specGroups.find(g => g.names.en.includes('Topping'));
    if (toppingsGroup) {
      console.log('\nToppings Group:', toppingsGroup.names.en);
      const options = await db.getSpecificationOptions(toppingsGroup.id);
      console.log('Topping Options:');
      options.forEach(opt => {
        console.log(`  - ${opt.names.en}: +¥${opt.priceModifier}`);
      });
    }
  }
}
