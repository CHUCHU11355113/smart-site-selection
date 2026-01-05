import React from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Languages, Edit } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Admin() {
  const { user } = useAuth();
  const { ml } = useLanguage();
  const [selectedProduct, setSelectedProduct] = React.useState<any>(null);
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  const [priceDialogOpen, setPriceDialogOpen] = React.useState(false);
  const [selectedSize, setSelectedSize] = React.useState<any>(null);
  const [previewProduct, setPreviewProduct] = React.useState<any>(null);
  const [previewDialogOpen, setPreviewDialogOpen] = React.useState(false);

  const { data: products, refetch } = trpc.products.list.useQuery();
  
  const updateProductMutation = trpc.admin.updateProduct.useMutation({
    onSuccess: () => {
      refetch();
      setEditDialogOpen(false);
      toast.success("Product updated successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const updatePriceMutation = trpc.admin.updateProductSize.useMutation({
    onSuccess: () => {
      refetch();
      setPriceDialogOpen(false);
      toast.success("Price updated successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const handleEditProduct = (product: any) => {
    setSelectedProduct(product);
    setEditDialogOpen(true);
  };
  
  const handleEditPrice = (product: any, size: any) => {
    setSelectedProduct(product);
    setSelectedSize(size);
    setPriceDialogOpen(true);
  };
  
  const handleSaveProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    updateProductMutation.mutate({
      id: selectedProduct.id,
      names: {
        zh: formData.get("name_zh") as string,
        en: formData.get("name_en") as string,
        ru: formData.get("name_ru") as string,
      },
      descriptions: {
        zh: formData.get("desc_zh") as string,
        en: formData.get("desc_en") as string,
        ru: formData.get("desc_ru") as string,
      },
      imageUrl: formData.get("imageUrl") as string,
    });
  };
  
  const handleSavePrice = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    updatePriceMutation.mutate({
      id: selectedSize.id,
      price: formData.get("price") as string,
    });
  };

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-500">Access Denied: Admin only</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Admin Panel - Product Management</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products?.map((product) => (
            <Card key={product.id} className="p-4">
              <img
                src={product.imageUrl || "https://via.placeholder.com/300"}
                alt={ml(product.names)}
                className="w-full h-48 object-cover rounded-lg mb-4"
              />
              <h3 className="font-semibold text-lg mb-2 text-ellipsis-safe">
                {ml(product.names)}
              </h3>
              <p className="text-sm text-gray-600 mb-2 text-ellipsis-2">
                {ml(product.descriptions)}
              </p>
              
              {/* Product Sizes */}
              <div className="mb-4 space-y-2">
                {product.sizes?.map((size: any) => (
                  <div key={size.id} className="flex items-center justify-between text-sm">
                    <span>{ml(size.names)}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-pink-500">¥{size.price}</span>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditPrice(product, size)}
                      >
                        Edit Price
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPreviewProduct(product);
                    setPreviewDialogOpen(true);
                  }}
                >
                  <Languages className="w-4 h-4 mr-1" />
                  Preview
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEditProduct(product)}
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Edit Product Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Chinese Name (中文名称)</label>
                <input
                  name="name_zh"
                  defaultValue={selectedProduct.names.zh}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">English Name</label>
                <input
                  name="name_en"
                  defaultValue={selectedProduct.names.en}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Russian Name (Русское название)</label>
                <input
                  name="name_ru"
                  defaultValue={selectedProduct.names.ru}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Chinese Description (中文描述)</label>
                <textarea
                  name="desc_zh"
                  defaultValue={selectedProduct.descriptions.zh}
                  className="w-full px-3 py-2 border rounded-md"
                  rows={3}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">English Description</label>
                <textarea
                  name="desc_en"
                  defaultValue={selectedProduct.descriptions.en}
                  className="w-full px-3 py-2 border rounded-md"
                  rows={3}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Russian Description (Русское описание)</label>
                <textarea
                  name="desc_ru"
                  defaultValue={selectedProduct.descriptions.ru}
                  className="w-full px-3 py-2 border rounded-md"
                  rows={3}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Image URL</label>
                <input
                  name="imageUrl"
                  defaultValue={selectedProduct.imageUrl}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateProductMutation.isPending}>
                  {updateProductMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Price Dialog */}
      <Dialog open={priceDialogOpen} onOpenChange={setPriceDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Price</DialogTitle>
          </DialogHeader>
          {selectedSize && selectedProduct && (
            <form onSubmit={handleSavePrice} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {ml(selectedProduct.names)} - {ml(selectedSize.names)}
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">¥</span>
                  <input
                    name="price"
                    type="number"
                    step="0.01"
                    defaultValue={selectedSize.price}
                    className="w-full px-3 py-2 border rounded-md text-lg"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setPriceDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updatePriceMutation.isPending}>
                  {updatePriceMutation.isPending ? "Saving..." : "Save Price"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Multi-language Preview Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Multi-Language Preview</DialogTitle>
          </DialogHeader>
          {previewProduct && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Chinese */}
              <div className="border rounded-lg p-4">
                <h3 className="text-lg font-bold mb-2 text-center">中文 (Chinese)</h3>
                <img
                  src={previewProduct.imageUrl || "https://via.placeholder.com/300"}
                  alt={previewProduct.names.zh}
                  className="w-full h-40 object-cover rounded-lg mb-3"
                />
                <h4 className="font-semibold text-base mb-2 text-safe">
                  {previewProduct.names.zh || "(未设置)"}
                </h4>
                <p className="text-sm text-gray-600 text-safe">
                  {previewProduct.descriptions.zh || "(未设置)"}
                </p>
              </div>

              {/* English */}
              <div className="border rounded-lg p-4">
                <h3 className="text-lg font-bold mb-2 text-center">English</h3>
                <img
                  src={previewProduct.imageUrl || "https://via.placeholder.com/300"}
                  alt={previewProduct.names.en}
                  className="w-full h-40 object-cover rounded-lg mb-3"
                />
                <h4 className="font-semibold text-base mb-2 text-safe">
                  {previewProduct.names.en || "(Not set)"}
                </h4>
                <p className="text-sm text-gray-600 text-safe">
                  {previewProduct.descriptions.en || "(Not set)"}
                </p>
              </div>

              {/* Russian */}
              <div className="border rounded-lg p-4">
                <h3 className="text-lg font-bold mb-2 text-center">Русский (Russian)</h3>
                <img
                  src={previewProduct.imageUrl || "https://via.placeholder.com/300"}
                  alt={previewProduct.names.ru}
                  className="w-full h-40 object-cover rounded-lg mb-3"
                />
                <h4 className="font-semibold text-base mb-2 text-safe">
                  {previewProduct.names.ru || "(Не установлено)"}
                </h4>
                <p className="text-sm text-gray-600 text-safe">
                  {previewProduct.descriptions.ru || "(Не установлено)"}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
