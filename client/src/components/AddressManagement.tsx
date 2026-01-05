import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { MapPin, Plus, Edit2, Trash2, Check } from "lucide-react";
import { toast } from "sonner";

interface AddressFormData {
  recipientName: string;
  label: string;
  fullAddress: string;
  postalCode: string;
  phoneNumber: string;
  isDefault: boolean;
}

export default function AddressManagement() {
  const { t } = useLanguage();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<AddressFormData>({
    recipientName: "",
    label: "",
    fullAddress: "",
    postalCode: "",
    phoneNumber: "",
    isDefault: false,
  });

  const utils = trpc.useUtils();
  const { data: addresses = [], isLoading } = trpc.user.addresses.useQuery();
  
  const createMutation = trpc.user.createAddress.useMutation({
    onSuccess: () => {
      utils.user.addresses.invalidate();
      setIsDialogOpen(false);
      resetForm();
      toast.success(t("address.createSuccess"));
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.user.updateAddress.useMutation({
    onSuccess: () => {
      utils.user.addresses.invalidate();
      setIsDialogOpen(false);
      resetForm();
      toast.success(t("address.updateSuccess"));
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.user.deleteAddress.useMutation({
    onSuccess: () => {
      utils.user.addresses.invalidate();
      toast.success(t("address.deleteSuccess"));
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      recipientName: "",
      label: "",
      fullAddress: "",
      postalCode: "",
      phoneNumber: "",
      isDefault: false,
    });
    setEditingId(null);
  };

  const handleOpenDialog = (address?: any) => {
    if (address) {
      setEditingId(address.id);
      setFormData({
        recipientName: address.recipientName || "",
        label: address.label || "",
        fullAddress: address.fullAddress,
        postalCode: address.postalCode || "",
        phoneNumber: address.phoneNumber,
        isDefault: address.isDefault,
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.recipientName.trim() || !formData.fullAddress.trim() || !formData.phoneNumber.trim()) {
      toast.error(t("address.fillRequired"));
      return;
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, ...formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm(t("address.confirmDelete"))) {
      deleteMutation.mutate({ id });
    }
  };

  if (isLoading) {
    return (
      <div className="px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-24 bg-gray-200 rounded-xl"></div>
          <div className="h-24 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">{t("address.title")}</h2>
        <Button
          size="sm"
          onClick={() => handleOpenDialog()}
          className="bg-pink-500 hover:bg-pink-600"
        >
          <Plus className="w-4 h-4 mr-1" />
          {t("address.addNew")}
        </Button>
      </div>

      {addresses.length === 0 ? (
        <Card className="p-8 text-center">
          <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 mb-4">{t("address.empty")}</p>
          <Button onClick={() => handleOpenDialog()} variant="outline">
            {t("address.addFirst")}
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {addresses.map((address) => (
            <Card key={address.id} className="p-4 relative">
              {address.isDefault && (
                <div className="absolute top-2 right-2">
                  <span className="bg-pink-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    {t("address.default")}
                  </span>
                </div>
              )}
              
              <div className="pr-20">
                <div className="text-sm font-semibold text-gray-900 mb-1">
                  {address.recipientName}
                  {address.label && (
                    <span className="text-pink-500 ml-2">({address.label})</span>
                  )}
                </div>
                <div className="text-sm text-gray-800 mb-1">{address.fullAddress}</div>
                {address.postalCode && (
                  <div className="text-sm text-gray-600 mb-1">{address.postalCode}</div>
                )}
                <div className="text-sm text-gray-600">{address.phoneNumber}</div>
              </div>

              <div className="absolute bottom-4 right-4 flex gap-2">
                <button
                  onClick={() => handleOpenDialog(address)}
                  className="p-2 text-gray-600 hover:text-pink-500 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(address.id)}
                  className="p-2 text-gray-600 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? t("address.edit") : t("address.addNew")}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="recipientName">{t("address.recipientName")} *</Label>
              <Input
                id="recipientName"
                placeholder={t("address.recipientPlaceholder")}
                value={formData.recipientName}
                onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="label">{t("address.label")}</Label>
              <Input
                id="label"
                placeholder={t("address.labelPlaceholder")}
                value={formData.label}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="fullAddress">{t("address.fullAddress")} *</Label>
              <Input
                id="fullAddress"
                placeholder={t("address.addressPlaceholder")}
                value={formData.fullAddress}
                onChange={(e) => setFormData({ ...formData, fullAddress: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="postalCode">{t("address.postalCode")}</Label>
              <Input
                id="postalCode"
                placeholder={t("address.postalPlaceholder")}
                value={formData.postalCode}
                onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="phoneNumber">{t("address.phoneNumber")} *</Label>
              <Input
                id="phoneNumber"
                placeholder={t("address.phonePlaceholder")}
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                required
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isDefault"
                checked={formData.isDefault}
                onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                className="w-4 h-4 text-pink-500 rounded"
              />
              <Label htmlFor="isDefault" className="cursor-pointer">
                {t("address.setAsDefault")}
              </Label>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setIsDialogOpen(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-pink-500 hover:bg-pink-600"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? t("common.saving")
                  : t("common.save")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
