"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "../ui/button";
import { ButtonGroup } from "../ui/button-group";
import { Sidebar, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../ui/sidebar";
import { Logout01Icon, ShoppingCart01Icon, TransactionHistoryIcon } from "@hugeicons/core-free-icons";
import { useUser } from "../providers/user-provider";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useState } from "react";
import { Tabs, TabsContent } from "../ui/tabs";
import { cn } from "@/lib/utils";
import { SessionCart } from "./session-sidebar-cart";
import { SessionDetails } from "./session-sidebar-details";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";
import { signOut } from "@/services/auth";
import { isNative } from "@/lib/native";
import { SessionUser } from "./session-sidebar-user";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { closeUserSessionClient } from "@/lib/db/client-actions";
import { useBranch } from "../providers/branch-provider";

export function SessionSidebar() {
  const { user } = useUser();
  const { branch } = useBranch();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"cart" | "history" | "user">("cart");

  const handleLogout = async () => {
    try {
      // En modo Electron, cerrar la sesión de trabajo primero usando la función cliente
      if (typeof window !== 'undefined' && isNative() && user && branch) {
        try {
          const closeResult = await closeUserSessionClient(user.id, branch.id);
          if (!closeResult.success) {
            console.warn('[handleLogout] No se pudo cerrar sesión de trabajo:', closeResult.error);
          }
        } catch (e) {
          console.warn('[handleLogout] Error al cerrar sesión de trabajo:', e);
          // No bloquear el logout si falla el cierre de sesión
        }
      }
      
      // Limpiar localStorage en modo Electron antes de cerrar sesión
      if (typeof window !== 'undefined' && isNative()) {
        try {
          localStorage.removeItem('kapok-session-token');
          localStorage.removeItem('kapok-session-user');
        } catch (e) {
          console.warn('[handleLogout] No se pudo limpiar localStorage:', e);
        }
      }
      
      // Esperar un momento para asegurar que la sesión se cerró antes de signOut
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const result = await signOut();
      if (result?.shouldRedirect && result?.redirectTo) {
        toast.success("Sesión cerrada exitosamente");
        navigate(result.redirectTo, { replace: true });
      } else {
        toast.success("Sesión cerrada exitosamente");
        navigate("/login", { replace: true });
      }
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      toast.error("Error al cerrar sesión");
      // Limpiar localStorage de todos modos
      if (typeof window !== 'undefined' && isNative()) {
        try {
          localStorage.removeItem('kapok-session-token');
          localStorage.removeItem('kapok-session-user');
        } catch (e) {
          // Ignorar error
        }
      }
      // Intentar redirigir de todos modos
      navigate("/login", { replace: true });
    }
  };
  
  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarMenu className="flex flex-row! items-center justify-between">
          <SidebarMenuItem className="flex-1">
            <SidebarMenuButton size="lg" onClick={() => setTab("user")} className="w-min">
              <Avatar>
                <AvatarImage src="/avatar.png" />
                <AvatarFallback>
                  {user?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{user?.name}</span>
                <span className="text-xs text-muted-foreground">{user?.email}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <ButtonGroup className="ml-auto">
              <Button size="icon" variant="ghost" onClick={() => setTab("cart")}>
                <HugeiconsIcon icon={ShoppingCart01Icon} strokeWidth={2} />
              </Button>
              <Button size="icon" variant="ghost" onClick={() => setTab("history")}>
                <HugeiconsIcon icon={TransactionHistoryIcon} strokeWidth={2} />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="icon" variant="ghost" className="text-destructive">
                    <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirmar cierre de sesión</AlertDialogTitle>
                    <AlertDialogDescription>¿Estás seguro de querer cerrar sesión?, no volvera el estado actual de la sesión. Verifique sus ventas y bonificaciones antes de cerrar sesión.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel asChild>
                      <Button variant="outline">Cancelar</Button>
                    </AlertDialogCancel>
                    <Button variant="destructive" onClick={handleLogout}>Confirmar</Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </ButtonGroup>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>  
      <Tabs className={cn("h-full overflow-hidden")} value={tab} >
        <TabsContent value="cart" className="h-full">
          <SessionCart/>
        </TabsContent>
        <TabsContent value="history" className="h-full">
          <SessionDetails/>
        </TabsContent>
        <TabsContent value="user" className="h-full min-h-full flex-1">
          <SessionUser/>
        </TabsContent>
      </Tabs>
    </Sidebar>
  );
}