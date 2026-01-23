import { CartProduct } from "@/types";
import React from "react";
import { Item, ItemHeader, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemFooter } from "../ui/item";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert01Icon, PackageOutOfStockIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

// Funciones utilitarias para manejar fechas de vencimiento (fuera del componente para evitar recrearlas)
function getDaysUntilExpiration(expirationDate: string | null | undefined): number | null {
    if (!expirationDate) return null;
    
    const expiration = new Date(expirationDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiration.setHours(0, 0, 0, 0);
    
    const diffTime = expiration.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }
  
function isExpiringSoon(expirationDate: string | null | undefined): boolean {
const daysUntilExpiration = getDaysUntilExpiration(expirationDate);
if (daysUntilExpiration === null) return false;

// Considerar que falta 1 mes o menos (30 días)
return daysUntilExpiration <= 30 && daysUntilExpiration >= 0;
}

function formatExpirationDate(expirationDate: string | null | undefined): string | null {
if (!expirationDate) return null;

try {
    const date = new Date(expirationDate);
    return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    });
} catch {
    return null;
}
}

// Memoizar el componente del producto para evitar re-renders innecesarios
export const ProductItem = React.memo(({ 
product, 
onAddToCart 
}: { 
product: CartProduct; 
onAddToCart: (product: CartProduct) => void;
}) => {
// Memoizar cálculos de vencimiento
const expirationData = React.useMemo(() => {
    const expirationDate = product.expiration;
    const daysUntilExpiration = getDaysUntilExpiration(expirationDate);
    const expiringSoon = isExpiringSoon(expirationDate);
    const formattedExpiration = formatExpirationDate(expirationDate);
    const isExpired = daysUntilExpiration !== null && daysUntilExpiration < 0;
    
    return {
    expirationDate,
    daysUntilExpiration,
    expiringSoon,
    formattedExpiration,
    isExpired
    };
}, [product.expiration]);

const hasBonification = product.bonification && product.bonification > 0;
const handleClick = React.useCallback(() => {
    onAddToCart(product);
}, [product, onAddToCart]);

return (
    <Item 
    className={cn(product.stock === 0 && "pointer-events-none","cursor-pointer bg-card dark:bg-background")}
    variant="outline" 
    onClick={handleClick}
    >
      <ItemContent>
        <ItemHeader className="gap-3">
          <ItemMedia>
          <Avatar className={cn("size-10", !hasBonification && "grayscale", product.stock === 0 && "grayscale")}>
              <AvatarImage src="/banana.svg"/>
              <AvatarFallback className="text-amber-500">
              {product.name.charAt(0)}
              </AvatarFallback>
          </Avatar>
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="line-clamp-1">{product.name}</ItemTitle>
            <ItemDescription>
                Stock: {product.stock} unidades
            </ItemDescription>
          </ItemContent>
        </ItemHeader>
        <ItemFooter>
            <div className="flex items-center gap-1 mt-1 flex-wrap">
            {product.brand && <Badge variant="secondary">{product.brand}</Badge>}
            {product.presentations.length > 0 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="secondary">{product.presentations.length} presentaciones</Badge>
                </TooltipTrigger>
                <TooltipContent>
                  {product.presentations.map((presentation) => (
                    <div key={presentation.id} className="flex items-center justify-between gap-2">
                      <span className="capitalize">{presentation.variant}</span>
                      <span className="font-medium">
                        {presentation.price !== null ? `S/${presentation.price.toFixed(2)}` : "Sin precio"}
                      </span>
                    </div>
                  ))}
                </TooltipContent>
              </Tooltip>
            )}
            {expirationData.expirationDate && (
              <Tooltip>
                <TooltipTrigger asChild>
                    <Badge 
                    variant={expirationData.isExpired ? "destructive" : expirationData.expiringSoon ? "destructive" : "secondary"}
                    className="flex items-center gap-1"
                    >
                    {expirationData.isExpired ? (
                        "Vencido"
                    ) : expirationData.expiringSoon ? (
                        <span>{expirationData.daysUntilExpiration === 0 ? "Vence hoy" : `${expirationData.daysUntilExpiration} días`}</span>
                    ) : (
                        <span>{expirationData.formattedExpiration}</span>
                    )}
                    </Badge>
                </TooltipTrigger>
                <TooltipContent>
                    <p>
                    {expirationData.isExpired 
                        ? `Este producto venció el ${expirationData.formattedExpiration}`
                        : expirationData.expiringSoon
                        ? `Vence en ${expirationData.daysUntilExpiration} ${expirationData.daysUntilExpiration === 1 ? "día" : "días"} (${expirationData.formattedExpiration})`
                        : `Vence el ${expirationData.formattedExpiration}`}
                    </p>
                </TooltipContent>
              </Tooltip>
            )}
            {product.stock === 0 && (
              <Badge variant="destructive">
                Sin stock
              </Badge>
            )}
            </div>
        </ItemFooter>
      </ItemContent>
      <ItemContent>
        <ItemTitle>S/{(product.basePrice || 0).toFixed(2)}</ItemTitle>
      </ItemContent>
    </Item>
);
});