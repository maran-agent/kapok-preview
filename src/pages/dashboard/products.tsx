import { Link } from 'react-router-dom';
import { CreateProductDialog } from '@/components/dashboard/products/create-product-dialog';
import { ImportProductsDialog } from '@/components/dashboard/products/import-products-dialog';
import { ProductsTable } from '@/components/dashboard/products/products-table';
import { DeleteProductsDialog } from '@/components/dashboard/products/delete-products-dialog';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Spinner } from '@/components/ui/spinner';
import { LoadingOverlay } from '@/components/loading-overlay';
import { useProducts, useSelectedBranch } from '@/hooks';
import { HugeiconsIcon } from "@hugeicons/react";
import { SearchIcon, PackageOutOfStockIcon, DeleteIcon } from "@hugeicons/core-free-icons";
import { useState, useCallback, useMemo } from 'react';
import type { ProductWithPresentations } from '@/types';
import { CreateReportDialog } from '@/components/dashboard/products/create-report-dialog';
import { cn } from '@/lib/utils';

export function ProductsPage() {
  const { selectedBranch, isLoading: branchLoading, branches } = useSelectedBranch();
  const { 
    data: products = [], 
    isLoading: productsLoading,
    isPending: productsPending,
    isFetching: productsFetching,
    isError: productsError,
    error: productsErrorData,
  } = useProducts(selectedBranch?.id);

  // const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter] = useState<string>('all');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<ProductWithPresentations[]>([]);
  const [deleteProductsDialogOpen, setDeleteProductsDialogOpen] = useState(false);

  // Estado de carga: 
  // - Si está cargando el branch, mostrar loading
  // - Si hay branch pero los productos están pendientes o cargando, mostrar loading
  // En React Query v5, isPending es true cuando la query está ejecutándose inicialmente
  // isLoading solo es true cuando no hay datos y está cargando
  const hasValidBranch = selectedBranch && selectedBranch.id;
  const isLoading = Boolean(branchLoading || (hasValidBranch && (productsPending || productsLoading)));
  const isUpdatingData = productsFetching && !productsPending && !productsLoading;
  
  // Si no hay branch pero ya terminó de cargar, mostrar mensaje apropiado
  const hasNoBranch = !branchLoading && !hasValidBranch;

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        searchQuery === '' ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesBrand = brandFilter === 'all' || product.brand === brandFilter;

      return matchesSearch && matchesBrand;
    });
  }, [products, searchQuery, brandFilter]);

  const handleSelectionChange = useCallback((ids: string[], selectedProducts: ProductWithPresentations[]) => {
    setSelectedProductIds(ids);
    setSelectedProducts(selectedProducts);
  }, []);

  const handleBulkDelete = () => {
    setDeleteProductsDialogOpen(true);
  };

  const handleBulkDeleteSuccess = () => {
    setSelectedProductIds([]);
    setSelectedProducts([]);
    // TanStack Query invalidará automáticamente las queries
  };

  // Si no hay branch después de cargar, mostrar mensaje
  if (hasNoBranch) {
    return (
      <div className='p-6 container mx-auto'>
        <div className='py-24'>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <HugeiconsIcon icon={PackageOutOfStockIcon} strokeWidth={2} />
              </EmptyMedia>
              <EmptyTitle>No hay negocio seleccionado</EmptyTitle>
              <EmptyDescription>
                {branches.length > 0 
                  ? `Tu negocio está disponible. Por favor, espera un momento mientras se cargan los productos.`
                  : 'No tienes un negocio asociado. Contacta al administrador o crea un negocio si eres el propietario.'}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      </div>
    );
  }

  // Mostrar error si hay uno y el branch ya está cargado
  if (!branchLoading && hasValidBranch && productsError && !productsPending && !productsLoading) {
    return (
      <div className='p-6 container mx-auto'>
        <div className='py-24'>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <HugeiconsIcon icon={PackageOutOfStockIcon} strokeWidth={2} />
              </EmptyMedia>
              <EmptyTitle>Error al cargar productos</EmptyTitle>
              <EmptyDescription>
                {productsErrorData instanceof Error 
                  ? productsErrorData.message 
                  : 'Ocurrió un error al cargar los productos. Por favor, intenta de nuevo.'}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      </div>
    );
  }

  return (
    <div className='p-6 container mx-auto'>
      <LoadingOverlay isLoading={isLoading} />
      {!isLoading && (
        <div className='space-y-4'>
          <div className={cn('flex justify-between gap-4', products.length == 0 && 'hidden')}>
            <div className='flex items-center gap-2'>
              <InputGroup className='w-96'>
                <InputGroupInput
                  placeholder='Buscar productos...'
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  disabled={isUpdatingData}
                />
                <InputGroupAddon>
                  <HugeiconsIcon icon={SearchIcon} strokeWidth={2} />
                </InputGroupAddon>
                <CreateReportDialog />
              </InputGroup>
            </div>
            <div className='flex items-center gap-2'>
              {isUpdatingData && (
                <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                  <Spinner className='size-4' />
                  <span>Actualizando...</span>
                </div>
              )}
              {selectedProductIds.length > 0 ? (
                <Button
                  variant='destructive'
                  onClick={handleBulkDelete}
                  disabled={isUpdatingData}
                  size='sm'
                >
                  <HugeiconsIcon icon={DeleteIcon} strokeWidth={2} />
                  Eliminar {selectedProductIds.length} producto(s)
                </Button>
              ) : (
                <>
                  <Link to="/dashboard/purchases/create">
                    <Button variant='outline' disabled={isUpdatingData} size='sm' title="Funcionalidad no disponible">
                      Realizar pedido
                    </Button>
                  </Link>
                  <CreateProductDialog />
                </>
              )}
            </div>
          </div>
          {filteredProducts.length === 0 ? (
            <div className='h-dvh flex items-center justify-center'>
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant='icon'>
                    <HugeiconsIcon icon={PackageOutOfStockIcon} strokeWidth={2} />
                  </EmptyMedia>
                  <EmptyTitle>
                    {searchQuery || brandFilter !== 'all'
                      ? 'No se encontraron productos'
                      : 'No hay productos en esta sucursal'}
                  </EmptyTitle>
                  <EmptyDescription>
                    {searchQuery || brandFilter !== 'all'
                      ? 'Intenta ajustar los filtros de búsqueda'
                      : 'Crea tu primer producto para esta sucursal'}
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <div className='flex items-center gap-2'>
                    <ImportProductsDialog />
                    <CreateProductDialog />
                  </div>
                </EmptyContent>
              </Empty>
            </div>
          ) : (
            <div className='relative'>
              {isUpdatingData && (
                <div className='absolute inset-0 bg-background/50 backdrop-blur-[1px] z-10 rounded-lg' />
              )}
              <ProductsTable 
                products={filteredProducts} 
                onProductUpdated={() => {}}
                onSelectionChange={handleSelectionChange}
                onBulkDelete={handleBulkDelete}
              />
            </div>
          )}
        </div>
      )}

      {/* Diálogo de eliminación múltiple */}
      <DeleteProductsDialog
        productIds={selectedProductIds}
        productNames={selectedProducts.map((p) => p.name)}
        open={deleteProductsDialogOpen}
        onOpenChange={setDeleteProductsDialogOpen}
        onSuccess={handleBulkDeleteSuccess}
      />
    </div>
  );
}
