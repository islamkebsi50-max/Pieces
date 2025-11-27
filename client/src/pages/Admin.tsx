import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Package, 
  Car, 
  Search,
  Loader2,
  X,
  Settings,
  ChevronLeft
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertPartSchema, insertVehicleSchema, CATEGORIES } from "@shared/schema";
import type { Part, Vehicle } from "@shared/schema";

const partFormSchema = insertPartSchema.extend({
  price: z.coerce.number().positive("Price must be positive"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
});

const vehicleFormSchema = insertVehicleSchema.extend({
  year: z.coerce.number().int().min(1900).max(2030),
});

type PartFormData = z.infer<typeof partFormSchema>;
type VehicleFormData = z.infer<typeof vehicleFormSchema>;

export default function Admin() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("parts");
  const [partDialogOpen, setPartDialogOpen] = useState(false);
  const [vehicleDialogOpen, setVehicleDialogOpen] = useState(false);
  const [editingPart, setEditingPart] = useState<Part | null>(null);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [deletePartId, setDeletePartId] = useState<number | null>(null);
  const [deleteVehicleId, setDeleteVehicleId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const { data: parts = [], isLoading: partsLoading } = useQuery<Part[]>({
    queryKey: ["/api/parts"],
  });

  const { data: vehicles = [], isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const partForm = useForm<PartFormData>({
    resolver: zodResolver(partFormSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      image_url: "",
      category: "",
      stock: 0,
      oem_number: "",
    },
  });

  const vehicleForm = useForm<VehicleFormData>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: {
      make: "",
      model: "",
      year: new Date().getFullYear(),
      engine_type: "",
    },
  });

  const partMutation = useMutation({
    mutationFn: async (data: PartFormData) => {
      if (editingPart) {
        return apiRequest("PATCH", `/api/parts/${editingPart.id}`, data);
      }
      return apiRequest("POST", "/api/parts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parts"] });
      setPartDialogOpen(false);
      setEditingPart(null);
      partForm.reset();
      setPreviewUrl("");
      toast({
        title: editingPart ? "Part updated" : "Part added",
        description: editingPart
          ? "The part has been updated successfully."
          : "The new part has been added to the catalog.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save the part. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deletePartMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/parts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parts"] });
      setDeletePartId(null);
      toast({
        title: "Part deleted",
        description: "The part has been removed from the catalog.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete the part.",
        variant: "destructive",
      });
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      const imageUrl = data.url;

      partForm.setValue("image_url", imageUrl);
      setPreviewUrl(imageUrl);
      toast({
        title: "Image uploaded",
        description: "Your image has been uploaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const vehicleMutation = useMutation({
    mutationFn: async (data: VehicleFormData) => {
      if (editingVehicle) {
        return apiRequest("PATCH", `/api/vehicles/${editingVehicle.id}`, data);
      }
      return apiRequest("POST", "/api/vehicles", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      setVehicleDialogOpen(false);
      setEditingVehicle(null);
      vehicleForm.reset();
      toast({
        title: editingVehicle ? "Vehicle updated" : "Vehicle added",
        description: editingVehicle
          ? "The vehicle has been updated successfully."
          : "The new vehicle has been added.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save the vehicle. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteVehicleMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/vehicles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      setDeleteVehicleId(null);
      toast({
        title: "Vehicle deleted",
        description: "The vehicle has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete the vehicle.",
        variant: "destructive",
      });
    },
  });

  const openPartDialog = (part?: Part) => {
    if (part) {
      setEditingPart(part);
      partForm.reset({
        name: part.name,
        description: part.description,
        price: part.price,
        image_url: part.image_url || "",
        category: part.category,
        stock: part.stock,
        oem_number: part.oem_number,
      });
    } else {
      setEditingPart(null);
      partForm.reset();
    }
    setPartDialogOpen(true);
  };

  const openVehicleDialog = (vehicle?: Vehicle) => {
    if (vehicle) {
      setEditingVehicle(vehicle);
      vehicleForm.reset({
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        engine_type: vehicle.engine_type,
      });
    } else {
      setEditingVehicle(null);
      vehicleForm.reset();
    }
    setVehicleDialogOpen(true);
  };

  const filteredParts = parts.filter(
    (part) =>
      part.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      part.oem_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      part.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredVehicles = vehicles.filter(
    (vehicle) =>
      vehicle.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.year.toString().includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-accent/30">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/">
                <ChevronLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-admin-title">
                <Settings className="w-6 h-6" />
                Admin Panel
              </h1>
              <p className="text-muted-foreground">Manage your inventory and vehicles</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <TabsList>
              <TabsTrigger value="parts" data-testid="tab-parts">
                <Package className="w-4 h-4 mr-2" />
                Parts ({parts.length})
              </TabsTrigger>
              <TabsTrigger value="vehicles" data-testid="tab-vehicles">
                <Car className="w-4 h-4 mr-2" />
                Vehicles ({vehicles.length})
              </TabsTrigger>
            </TabsList>

            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-admin-search"
                />
              </div>
              {activeTab === "parts" ? (
                <Button onClick={() => openPartDialog()} data-testid="button-add-part">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Part
                </Button>
              ) : (
                <Button onClick={() => openVehicleDialog()} data-testid="button-add-vehicle">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Vehicle
                </Button>
              )}
            </div>
          </div>

          <TabsContent value="parts">
            <Card>
              <CardContent className="p-0">
                {partsLoading ? (
                  <div className="p-6 space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : filteredParts.length === 0 ? (
                  <div className="p-12 text-center">
                    <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="font-semibold text-lg mb-2">No parts found</h3>
                    <p className="text-muted-foreground mb-4">
                      {searchQuery
                        ? "No parts match your search criteria."
                        : "Get started by adding your first part."}
                    </p>
                    {!searchQuery && (
                      <Button onClick={() => openPartDialog()}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add First Part
                      </Button>
                    )}
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Part</TableHead>
                        <TableHead className="hidden md:table-cell">OEM</TableHead>
                        <TableHead className="hidden sm:table-cell">Category</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead className="hidden sm:table-cell">Stock</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredParts.map((part) => (
                        <TableRow key={part.id} data-testid={`row-part-${part.id}`}>
                          <TableCell>
                            <div className="font-medium">{part.name}</div>
                            <div className="text-xs text-muted-foreground md:hidden">
                              {part.oem_number}
                            </div>
                          </TableCell>
                          <TableCell className="hidden md:table-cell font-mono text-sm">
                            {part.oem_number}
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge variant="outline">{part.category}</Badge>
                          </TableCell>
                          <TableCell>${part.price.toFixed(2)}</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge
                              variant={
                                part.stock === 0
                                  ? "destructive"
                                  : part.stock <= 10
                                  ? "secondary"
                                  : "outline"
                              }
                            >
                              {part.stock}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openPartDialog(part)}
                                data-testid={`button-edit-part-${part.id}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeletePartId(part.id)}
                                data-testid={`button-delete-part-${part.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="vehicles">
            <Card>
              <CardContent className="p-0">
                {vehiclesLoading ? (
                  <div className="p-6 space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : filteredVehicles.length === 0 ? (
                  <div className="p-12 text-center">
                    <Car className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="font-semibold text-lg mb-2">No vehicles found</h3>
                    <p className="text-muted-foreground mb-4">
                      {searchQuery
                        ? "No vehicles match your search criteria."
                        : "Get started by adding your first vehicle."}
                    </p>
                    {!searchQuery && (
                      <Button onClick={() => openVehicleDialog()}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add First Vehicle
                      </Button>
                    )}
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Year</TableHead>
                        <TableHead>Make</TableHead>
                        <TableHead>Model</TableHead>
                        <TableHead className="hidden sm:table-cell">Engine</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredVehicles.map((vehicle) => (
                        <TableRow key={vehicle.id} data-testid={`row-vehicle-${vehicle.id}`}>
                          <TableCell>{vehicle.year}</TableCell>
                          <TableCell className="font-medium">{vehicle.make}</TableCell>
                          <TableCell>{vehicle.model}</TableCell>
                          <TableCell className="hidden sm:table-cell text-muted-foreground">
                            {vehicle.engine_type}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openVehicleDialog(vehicle)}
                                data-testid={`button-edit-vehicle-${vehicle.id}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteVehicleId(vehicle.id)}
                                data-testid={`button-delete-vehicle-${vehicle.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={partDialogOpen} onOpenChange={setPartDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPart ? "Edit Part" : "Add New Part"}
            </DialogTitle>
            <DialogDescription>
              {editingPart
                ? "Update the part information below."
                : "Fill in the details for the new part."}
            </DialogDescription>
          </DialogHeader>
          <Form {...partForm}>
            <form onSubmit={partForm.handleSubmit((data) => partMutation.mutate(data))} className="space-y-4">
              <FormField
                control={partForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Premium Oil Filter" {...field} data-testid="input-part-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={partForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="High-performance oil filter for enhanced engine protection..."
                        className="min-h-20"
                        {...field}
                        data-testid="input-part-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={partForm.control}
                  name="oem_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>OEM Number</FormLabel>
                      <FormControl>
                        <Input placeholder="OF-1001" {...field} data-testid="input-part-oem" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={partForm.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger data-testid="select-part-category">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CATEGORIES.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={partForm.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="24.99"
                          {...field}
                          data-testid="input-part-price"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={partForm.control}
                  name="stock"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stock</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="0"
                          placeholder="100"
                          {...field}
                          data-testid="input-part-stock"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormItem>
                <FormLabel>Product Image</FormLabel>
                <FormControl>
                  <div className="space-y-3">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      data-testid="input-part-image"
                    />
                    {uploadingImage && (
                      <p className="text-sm text-gray-500 flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Uploading...
                      </p>
                    )}
                    {previewUrl && (
                      <div className="relative">
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="w-32 h-32 object-cover rounded-md border border-gray-200"
                        />
                        <p className="text-sm text-green-600 mt-2">✓ Image uploaded</p>
                      </div>
                    )}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPartDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={partMutation.isPending} data-testid="button-save-part">
                  {partMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {editingPart ? "Update Part" : "Add Part"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={vehicleDialogOpen} onOpenChange={setVehicleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}
            </DialogTitle>
            <DialogDescription>
              {editingVehicle
                ? "Update the vehicle information below."
                : "Fill in the details for the new vehicle."}
            </DialogDescription>
          </DialogHeader>
          <Form {...vehicleForm}>
            <form onSubmit={vehicleForm.handleSubmit((data) => vehicleMutation.mutate(data))} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={vehicleForm.control}
                  name="make"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Make</FormLabel>
                      <FormControl>
                        <Input placeholder="Toyota" {...field} data-testid="input-vehicle-make" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={vehicleForm.control}
                  name="model"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Model</FormLabel>
                      <FormControl>
                        <Input placeholder="Camry" {...field} data-testid="input-vehicle-model" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={vehicleForm.control}
                  name="year"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1900"
                          max="2030"
                          placeholder="2020"
                          {...field}
                          data-testid="input-vehicle-year"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={vehicleForm.control}
                  name="engine_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Engine Type</FormLabel>
                      <FormControl>
                        <Input placeholder="2.5L I4" {...field} data-testid="input-vehicle-engine" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setVehicleDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={vehicleMutation.isPending} data-testid="button-save-vehicle">
                  {vehicleMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {editingVehicle ? "Update Vehicle" : "Add Vehicle"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deletePartId !== null} onOpenChange={() => setDeletePartId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Part</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this part? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletePartId && deletePartMutation.mutate(deletePartId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteVehicleId !== null} onOpenChange={() => setDeleteVehicleId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Vehicle</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this vehicle? This will also remove all part compatibility data for this vehicle.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteVehicleId && deleteVehicleMutation.mutate(deleteVehicleId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
