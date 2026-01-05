import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Edit, Trash, Languages } from "lucide-react";
import { toast } from "sonner";

export default function Admin() {
  const { user } = useAuth();
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewProduct, setPreviewProduct] = useState<any>(null);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);

  const { data: products, refetch } = trpc.products.list.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();

  // TODO: Implement create/update/delete mutations in backend
  const handleCreate = (data: any) => {
    console.log("Create product:", data);
    toast.info("Admin mutations not yet implemented");
  };

  const handleUpdate = (id: number, data: any) => {
    console.log("Update product:", id, data);
    toast.info("Admin mutations not yet implemented");
  };

  const handleDelete = (id: number) => {
    console.log("Delete product:", id);
    toast.info("Admin mutations not yet implemented");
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
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingProduct(null)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingProduct ? "Edit Product" : "Create New Product"}
                </DialogTitle>
              </DialogHeader>
              <ProductForm
                product={editingProduct}
                categories={categories || []}
                onSubmit={(data) => {
                  if (editingProduct) {
                    handleUpdate(editingProduct.id, data);
                  } else {
                    handleCreate(data);
                  }
                  setDialogOpen(false);
                }}
                onCancel={() => {
                  setDialogOpen(false);
                  setEditingProduct(null);
                }}
              />
            </DialogContent>
          </Dialog>

          {/* Multi-Language Preview Dialog */}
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products?.map((product) => (
            <Card key={product.id} className="p-4">
              <img
                src={product.imageUrl || "https://via.placeholder.com/300"}
                alt={product.names.en}
                className="w-full h-48 object-cover rounded-lg mb-4"
              />
              <h3 className="font-semibold text-lg mb-2 text-ellipsis-safe">{product.names.en}</h3>
              <p className="text-sm text-gray-600 mb-2 text-ellipsis-2">{product.descriptions.en}</p>
              <p className="text-sm text-gray-500 mb-4">Stock Type: {product.stockType}</p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPreviewProduct(product);
                    setPreviewDialogOpen(true);
                  }}
                >
                  <Languages className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingProduct(product);
                    setDialogOpen(true);
                  }}
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (confirm("Are you sure you want to delete this product?")) {
                      handleDelete(product.id);
                    }
                  }}
                >
                  <Trash className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductForm({
  product,
  categories,
  onSubmit,
  onCancel,
}: {
  product: any;
  categories: any[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    names: product?.names || { zh: "", en: "", ru: "" },
    descriptions: product?.descriptions || { zh: "", en: "", ru: "" },
    categoryId: product?.categoryId || "",
    imageUrl: product?.imageUrl || "",
    stockType: product?.stockType || "INSTANT",
    defaultTemperature: product?.defaultTemperature || "Cold",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Category</Label>
        <Select
          value={formData.categoryId.toString()}
          onValueChange={(value) => setFormData({ ...formData, categoryId: parseInt(value) })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id.toString()}>
                {cat.names.en}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Stock Type</Label>
        <Select
          value={formData.stockType}
          onValueChange={(value) => setFormData({ ...formData, stockType: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="INSTANT">INSTANT (Drinks)</SelectItem>
            <SelectItem value="PHYSICAL">PHYSICAL (Mall Products)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Name (English)</Label>
        <Input
          value={formData.names.en}
          onChange={(e) =>
            setFormData({
              ...formData,
              names: { ...formData.names, en: e.target.value },
            })
          }
          required
        />
      </div>

      <div>
        <Label>Name (Chinese)</Label>
        <Input
          value={formData.names.zh}
          onChange={(e) =>
            setFormData({
              ...formData,
              names: { ...formData.names, zh: e.target.value },
            })
          }
        />
      </div>

      <div>
        <Label>Name (Russian)</Label>
        <Input
          value={formData.names.ru}
          onChange={(e) =>
            setFormData({
              ...formData,
              names: { ...formData.names, ru: e.target.value },
            })
          }
        />
      </div>

      <div>
        <Label>Description (English)</Label>
        <Textarea
          value={formData.descriptions.en}
          onChange={(e) =>
            setFormData({
              ...formData,
              descriptions: { ...formData.descriptions, en: e.target.value },
            })
          }
        />
      </div>

      <div>
        <Label>Image URL</Label>
        <Input
          value={formData.imageUrl}
          onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
          placeholder="https://..."
        />
      </div>

      <div>
        <Label>Default Temperature</Label>
        <Select
          value={formData.defaultTemperature}
          onValueChange={(value) => setFormData({ ...formData, defaultTemperature: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Cold">Cold</SelectItem>
            <SelectItem value="Hot">Hot</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          {product ? "Update" : "Create"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
