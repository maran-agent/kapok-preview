"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CartProduct, ProductWithPresentations } from "@/types";
import { queryKeys } from "@/lib/query-keys";
import { getProducts, createProduct, updateProduct, deleteProduct } from "@/services";
import { getProductsClient, createProductClient, updateProductClient, deleteProductClient } from "@/lib/db/client-actions";
import { isNative } from "@/lib/native";
import { useUser } from "./use-user";

export function useProductsQuery(branchId: string | null | undefined) {
  const { user, isLoading: userLoading } = useUser();
  
  return useQuery({
    queryKey: branchId ? queryKeys.branchProducts.all(branchId) : ["products", "no-branch"],
    queryFn: async (): Promise<CartProduct[]> => {
      if (!branchId) {
        return [];
      }

      if (!user) {
        return [];
      }

      // En modo Electron, usar la versión cliente que usa IPC
      const result = typeof window !== 'undefined' && isNative()
        ? await getProductsClient(user.id, branchId)
        : await getProducts(branchId);

      if (!result.success || !result.products) {
        return [];
      }

      // Transform data to match CartProduct interface
      const mappedProducts: CartProduct[] = [];

      result.products.forEach((product) => {
        const presentations = product.product_presentations
          ?.filter((p: any) => p.is_active)
          .map((p: any) => ({
            id: p.id,
            variant: p.variant,
            units: p.units,
            price: p.price || product.price,
          })) || [];

        mappedProducts.push({
          id: product.id,
          name: product.name,
          brand: product.brand || "",
          description: product.description || "",
          image: "/item.webp",
          stock: product.stock || 0,
          basePrice: product.price || 0,
          baseCost: product.cost || 0,
          bonification: product.bonification || null,
          expiration: product.expiration || null,
          presentations: presentations,
          quantity: 0,
        });
      });

      return mappedProducts;
    },
    enabled: !!branchId && !!user && !userLoading, // Solo ejecutar si hay branchId, usuario y no está cargando
    staleTime: 2 * 60 * 1000, // 2 minutos - los productos pueden cambiar más frecuentemente
    retry: 1,
    // Evitar refetches innecesarios que causan recargas
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  const { user } = useUser();

  return useMutation({
    mutationFn: async (data: Parameters<typeof createProduct>[0]) => {
      if (typeof window !== 'undefined' && isNative() && user) {
        return await createProductClient(user.id, data);
      }
      return await createProduct(data);
    },
    onSuccess: (_, variables) => {
      // Invalidar y refetchear todas las queries relacionadas para actualización automática en tiempo real
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.branchProducts.all(variables.branchId),
        refetchType: 'all', // Refetchear todas las queries relacionadas (activas e inactivas)
      });
      queryClient.invalidateQueries({ 
        queryKey: ["products"],
        refetchType: 'all', // Refetchear todas las queries relacionadas (activas e inactivas)
      });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  const { user } = useUser();

  return useMutation({
    mutationFn: async ({ productId, data }: { productId: string; data: any }) => {
      if (typeof window !== 'undefined' && isNative() && user) {
        return await updateProductClient(user.id, productId, data);
      }
      return await updateProduct(productId, data);
    },
    onSuccess: () => {
      // Invalidar y refetchear todas las queries relacionadas para actualización automática en tiempo real
      queryClient.invalidateQueries({ 
        queryKey: ["products"],
        refetchType: 'all', // Refetchear todas las queries relacionadas (activas e inactivas)
      });
      queryClient.invalidateQueries({ 
        queryKey: ["products", "branch"],
        refetchType: 'all', // Refetchear todas las queries relacionadas (activas e inactivas)
      });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  const { user } = useUser();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (typeof window !== 'undefined' && isNative() && user) {
        return await deleteProductClient(user.id, productId);
      }
      return await deleteProduct(productId);
    },
    onSuccess: () => {
      // Invalidar y refetchear todas las queries relacionadas para actualización automática en tiempo real
      queryClient.invalidateQueries({ 
        queryKey: ["products"],
        refetchType: 'all', // Refetchear todas las queries relacionadas (activas e inactivas)
      });
      queryClient.invalidateQueries({ 
        queryKey: ["products", "branch"],
        refetchType: 'all', // Refetchear todas las queries relacionadas (activas e inactivas)
      });
    },
  });
}

export function useProduct(productId?: string) {
  return useQuery({
    queryKey: ["product", productId],
    queryFn: async () => {
      // Implementar si es necesario
      return null;
    },
    enabled: !!productId,
  });
}

/**
 * Hook para obtener productos como ProductWithPresentations (para la tabla de productos)
 */
export function useProducts(branchId: string | null | undefined) {
  // Obtener el usuario actual usando el hook que ya maneja Electron/server
  const { user, isLoading: userLoading } = useUser();
  
  return useQuery({
    queryKey: branchId ? queryKeys.branchProducts.all(branchId) : ["products", "no-branch"],
    queryFn: async (): Promise<ProductWithPresentations[]> => {
      if (!branchId) {
        return [];
      }

      if (!user) {
        throw new Error('Debes estar autenticado');
      }
      
      const result = typeof window !== 'undefined' && isNative()
        ? await getProductsClient(user.id, branchId)
        : await getProducts(branchId);

      if (!result.success) {
        // Si hay un error, lanzarlo para que React Query lo maneje correctamente
        throw new Error(result.error || 'Error al obtener productos');
      }

      if (!result.products) {
        return [];
      }

      return result.products as ProductWithPresentations[];
    },
    enabled: !!branchId && !!user && !userLoading, // Solo ejecutar si hay branchId, usuario y no está cargando
    staleTime: 0, // Los datos se consideran stale inmediatamente para asegurar actualizaciones después de invalidaciones
    retry: 1,
    gcTime: 5 * 60 * 1000, // 5 minutos de garbage collection (anteriormente cacheTime)
    refetchOnMount: true, // Refetchear cuando el componente se monta si los datos están stale
  });
}
