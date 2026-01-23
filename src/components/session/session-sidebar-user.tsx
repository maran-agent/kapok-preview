import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { SidebarContent } from "../ui/sidebar";
import { useUser } from "../providers/user-provider";
import { useBranch } from "../providers/branch-provider";
import { useBranchUserBenefitQuery } from "@/hooks/use-branch-user-query";
import { formatCurrency } from "@/lib/currency";

export function SessionUser() {
  const { user } = useUser();
  const { branch } = useBranch();
  const { data: benefit } = useBranchUserBenefitQuery(user?.id, branch?.id);
  
  return (
    <SidebarContent>
      <div className="flex flex-col items-center justify-center my-12 space-y-6">
        <Avatar className="mx-auto size-44">
          <AvatarImage src="/ape.svg" />
          <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col items-center justify-center">
          <span className="text-lg font-medium">{user?.name}</span>
          <span className="text-sm text-muted-foreground">{user?.email}</span>
        </div>
      </div>
      <div className="flex flex-col gap-2 px-6">
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Nombre</span>
          <span>{user?.name}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Email</span>
          <span>{user?.email}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Teléfono</span>
          <span>{user?.phone}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Bonificaciones</span>
          <span>{benefit ? formatCurrency(benefit) : formatCurrency(0)}</span>
        </div>
      </div>
    </SidebarContent>
  );
}