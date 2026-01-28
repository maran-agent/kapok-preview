import { DashHeader } from '@/components/dashboard/dash-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { HugeiconsIcon } from "@hugeicons/react";
import { 
  MoreHorizontalCircle01Icon, 
  ArrowRight,
  ShoppingBag01Icon,
  PackageOutOfStockIcon,
  AlertCircleIcon,
  TrendingUp,
  DollarCircleIcon,
  UserIcon,
  CalendarIcon,
} from "@hugeicons/core-free-icons";
import React, { useEffect, useState, useMemo } from 'react';
import { getDashboardStats } from '@/services/dashboard-actions';
import { formatCurrency } from '@/lib/currency';
import { LoadingOverlay } from '@/components/loading-overlay';
import { useUser } from '@/hooks';
import { getDashboardStatsClient } from '@/lib/db/client-actions';
import { isNative } from "@/lib/native";
import { useBranch } from '@/components/providers/branch-provider';
import { usePurchasesQuery, usePurchaseStatsQuery } from '@/hooks/use-purchases-query';
import { useProducts } from '@/hooks/use-products-query';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7days');
  const { user } = useUser();
  const { branch } = useBranch();
  
  // Obtener datos adicionales
  const { data: purchases = [] } = usePurchasesQuery(branch?.id, undefined);
  const { data: purchaseStats } = usePurchaseStatsQuery(branch?.id);
  const { data: products = [] } = useProducts(branch?.id);

  useEffect(() => {
    async function fetchStats() {
      // Esperar a que el usuario esté cargado
      if (!user) {
        return;
      }

      setLoading(true);
      try {
        const result = typeof window !== 'undefined' && isNative()
          ? await getDashboardStatsClient(user.id)
          : await getDashboardStats(user.id);
        
        if (result.success && result.data) {
          setStats(result.data);
        } else {
          console.error('Error al cargar estadísticas:', result.error);
          // Si no hay datos, establecer datos vacíos para evitar mostrar el mensaje de error
          setStats({
            totalRevenue: 0,
            newCustomers: 0,
            productsSold: 0,
            growthRate: 0,
            chartData: [],
            recentSessions: [],
          });
        }
      } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        // Establecer datos vacíos en caso de error
        setStats({
          totalRevenue: 0,
          newCustomers: 0,
          productsSold: 0,
          growthRate: 0,
          chartData: [],
          recentSessions: [],
        });
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [user]);

  const isLoading = loading || !user;

  if (!stats && !isLoading) {
    return (
      <React.Fragment>
        <DashHeader title='Dashboard' />
        <div className='p-6'>
          <Card>
            <CardContent className='pt-6'>
              <p className='text-center text-muted-foreground'>
                No se pudieron cargar las estadísticas
              </p>
            </CardContent>
          </Card>
        </div>
      </React.Fragment>
    );
  }

  // Calcular métricas adicionales
  const todayRevenue = useMemo(() => {
    if (!stats?.chartData) return 0;
    const today = new Date().toISOString().split('T')[0];
    const todayData = stats.chartData.find((d: any) => d.date === today);
    return todayData?.value || 0;
  }, [stats]);

  const averagePerSession = useMemo(() => {
    if (!stats || stats.productsSold === 0) return 0;
    return stats.totalRevenue / stats.productsSold;
  }, [stats]);

  const pendingPurchases = useMemo(() => {
    return purchases.filter((p: any) => p.status === 'pending').length;
  }, [purchases]);

  const lowStockProducts = useMemo(() => {
    return (products as any[]).filter((p: any) => (p.stock || 0) > 0 && (p.stock || 0) <= 10).length;
  }, [products]);

  const outOfStockProducts = useMemo(() => {
    return (products as any[]).filter((p: any) => (p.stock || 0) === 0).length;
  }, [products]);

  // Only define metrics and chart functions when stats exists
  const metrics = stats ? [
    {
      title: 'Ingresos Totales',
      value: formatCurrency(stats.totalRevenue),
      change: stats.growthRate >= 0 ? `+${stats.growthRate.toFixed(1)}%` : `${stats.growthRate.toFixed(1)}%`,
      trend: stats.growthRate >= 0 ? 'up' : 'down',
      description: stats.growthRate >= 0 ? 'Incremento este mes' : 'Disminución este mes',
      detail: 'Ventas de los últimos 30 días',
      icon: DollarCircleIcon,
    },
    {
      title: 'Ventas de Hoy',
      value: formatCurrency(todayRevenue),
      change: '+0%',
      trend: 'up',
      description: 'Ingresos del día',
      detail: new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }),
      icon: CalendarIcon,
    },
    {
      title: 'Promedio por Sesión',
      value: formatCurrency(averagePerSession),
      change: '+0%',
      trend: 'up',
      description: 'Ticket promedio',
      detail: `${stats.productsSold.toLocaleString()} sesiones`,
      icon: TrendingUp,
    },
    {
      title: 'Clientes Únicos',
      value: stats.newCustomers.toLocaleString(),
      change: '+0%',
      trend: 'up',
      description: 'Sesiones únicas',
      detail: 'Clientes activos este mes',
      icon: UserIcon,
    },
  ] : [];

  const alertMetrics = [
    {
      title: 'Pedidos Pendientes',
      value: pendingPurchases,
      description: 'Requieren atención',
      icon: ShoppingBag01Icon,
      variant: pendingPurchases > 0 ? 'destructive' : 'default' as const,
      link: '/dashboard/purchases',
    },
    {
      title: 'Productos Bajo Stock',
      value: lowStockProducts,
      description: 'Stock ≤ 10 unidades',
      icon: AlertCircleIcon,
      variant: lowStockProducts > 0 ? 'destructive' : 'default' as const,
      link: '/dashboard/products',
    },
    {
      title: 'Productos Sin Stock',
      value: outOfStockProducts,
      description: 'Stock agotado',
      icon: PackageOutOfStockIcon,
      variant: outOfStockProducts > 0 ? 'destructive' : 'default' as const,
      link: '/dashboard/products',
    },
  ];

  // Preparar datos del gráfico según el rango de tiempo seleccionado
  const getChartData = () => {
    if (!stats || !stats.chartData) return [];
    if (timeRange === '7days') {
      return stats.chartData.slice(-7);
    } else if (timeRange === '30days') {
      // Agrupar por semana si hay más de 7 días
      return stats.chartData;
    } else {
      // 3 meses - agrupar por mes
      return stats.chartData;
    }
  };

  const displayChartData = getChartData();
  const maxValue = Math.max(...displayChartData.map((d: { date: string; value: number }) => d.value), 1);
  const chartHeight = 300;
  const chartWidth = 1000;

  // Generar puntos para el gráfico SVG
  const generateChartPath = () => {
    if (displayChartData.length === 0) return '';
    const points = displayChartData.map((item: { date: string; value: number }, index: number) => {
      const x = (index / (displayChartData.length - 1)) * chartWidth;
      const y = chartHeight - (item.value / maxValue) * (chartHeight - 50) - 25;
      return { x, y };
    });
    
    const pathData = points.map((p: { x: number; y: number }, i: number) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    return pathData;
  };

  const generateAreaPath = () => {
    const linePath = generateChartPath();
    if (!linePath) return '';
    const lastPoint = displayChartData.length > 0 
      ? ((displayChartData.length - 1) / (displayChartData.length - 1)) * chartWidth 
      : chartWidth;
    return `${linePath} L ${lastPoint} ${chartHeight} L 0 ${chartHeight} Z`;
  };

  return (
    <React.Fragment>
      <LoadingOverlay isLoading={isLoading} />
      {stats && (
      <div className='p-6 space-y-6 overflow-y-auto'>
        {/* Métricas principales */}
        <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
          {metrics.map((metric, index) => (
            <Card key={index} className='relative overflow-hidden'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>{metric.title}</CardTitle>
                <div className={cn(
                  'p-2 rounded-lg',
                  metric.trend === 'up' ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'
                )}>
                  <HugeiconsIcon 
                    icon={metric.icon} 
                    className={cn(
                      'size-4',
                      metric.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    )} 
                    strokeWidth={2} 
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold mb-1'>{metric.value}</div>
                <p className='text-xs text-muted-foreground flex items-center gap-1 mb-1'>
                  <span
                    className={cn(
                      'font-medium',
                      metric.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    )}
                  >
                    {metric.change}
                  </span>
                  <span>{metric.description}</span>
                </p>
                <p className='text-xs text-muted-foreground flex items-center gap-1'>
                  {metric.detail}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Alertas y acciones rápidas */}
        <div className='grid gap-4 md:grid-cols-3'>
          {alertMetrics.map((alert, index) => (
            <Link key={index} to={alert.link}>
              <Card className={cn(
                'cursor-pointer transition-all hover:shadow-md',
                alert.variant === 'destructive' && 'border-destructive/50 bg-destructive/5'
              )}>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                  <CardTitle className='text-sm font-medium'>{alert.title}</CardTitle>
                  <div className={cn(
                    'p-2 rounded-lg',
                    alert.variant === 'destructive' 
                      ? 'bg-destructive/10 dark:bg-destructive/20' 
                      : 'bg-muted'
                  )}>
                    <HugeiconsIcon 
                      icon={alert.icon} 
                      className={cn(
                        'size-4',
                        alert.variant === 'destructive' 
                          ? 'text-destructive' 
                          : 'text-muted-foreground'
                      )} 
                      strokeWidth={2} 
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className={cn(
                    'text-3xl font-bold mb-1',
                    alert.variant === 'destructive' ? 'text-destructive' : ''
                  )}>
                    {alert.value}
                  </div>
                  <p className='text-xs text-muted-foreground'>{alert.description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Gráfico de ingresos y tabla de sesiones - Grid de 2 columnas */}
        <div className='grid gap-6 lg:grid-cols-2'>
          {/* Gráfico de ingresos */}
          <Card className='lg:col-span-2'>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <div>
                  <CardTitle>Ingresos Totales</CardTitle>
                  <CardDescription>Evolución de ingresos en el tiempo</CardDescription>
                </div>
                <Tabs value={timeRange} onValueChange={setTimeRange} className='w-auto'>
                  <TabsList>
                    <TabsTrigger value='7days'>Últimos 7 días</TabsTrigger>
                    <TabsTrigger value='30days'>Últimos 30 días</TabsTrigger>
                    <TabsTrigger value='3months'>Últimos 3 meses</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
          <CardContent>
            {/* Gráfico de área con datos reales */}
            <div className='h-[300px] w-full'>
              {displayChartData.length > 0 ? (
                <>
                  <svg className='w-full h-full' viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
                    <defs>
                      <linearGradient id='areaGradient' x1='0%' y1='0%' x2='0%' y2='100%'>
                        <stop offset='0%' stopColor='#6366f1' stopOpacity='0.3' />
                        <stop offset='100%' stopColor='#6366f1' stopOpacity='0' />
                      </linearGradient>
                    </defs>
                    {/* Área */}
                    <path
                      d={generateAreaPath()}
                      fill='url(#areaGradient)'
                    />
                    {/* Línea */}
                    <path
                      d={generateChartPath()}
                      fill='none'
                      stroke='#6366f1'
                      strokeWidth='2'
                    />
                    {/* Puntos */}
                    {displayChartData.map((item: { date: string; value: number }, index: number) => {
                      const x = (index / (displayChartData.length - 1)) * chartWidth;
                      const y = chartHeight - (item.value / maxValue) * (chartHeight - 50) - 25;
                      return (
                        <circle
                          key={index}
                          cx={x}
                          cy={y}
                          r='4'
                          fill='#6366f1'
                          className='drop-shadow-md'
                        />
                      );
                    })}
                  </svg>
                  {/* Etiquetas del eje X */}
                  <div className='flex justify-between mt-2 text-xs text-muted-foreground px-4'>
                    {displayChartData.map((item: { date: string; value: number }, i: number) => (
                      <span key={i}>{item.date}</span>
                    ))}
                  </div>
                </>
              ) : (
                <div className='flex items-center justify-center h-full text-muted-foreground'>
                  No hay datos para mostrar
                </div>
              )}
            </div>
          </CardContent>
          </Card>

          {/* Resumen de estadísticas adicionales */}
          <Card className='w-full col-span-2'>
            <CardHeader>
              <CardTitle>Resumen del Mes</CardTitle>
              <CardDescription>Estadísticas generales</CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>Total de Sesiones</span>
                <span className='text-lg font-semibold'>{stats.productsSold.toLocaleString()}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>Tasa de Crecimiento</span>
                <span className={cn(
                  'text-lg font-semibold',
                  stats.growthRate >= 0 ? 'text-green-600' : 'text-red-600'
                )}>
                  {stats.growthRate >= 0 ? '+' : ''}{stats.growthRate.toFixed(1)}%
                </span>
              </div>
              {purchaseStats && (
                <>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm text-muted-foreground'>Pedidos Totales</span>
                    <span className='text-lg font-semibold'>{purchaseStats.total || 0}</span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm text-muted-foreground'>Total en Compras</span>
                    <span className='text-lg font-semibold'>{formatCurrency(purchaseStats.totalAmount || 0)}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Tabla de sesiones recientes */}
        <Card>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle>Sesiones Recientes</CardTitle>
                <CardDescription>Últimas transacciones realizadas</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/dashboard/sales">
                  <HugeiconsIcon icon={ArrowRight} className='size-4' strokeWidth={2} />
                  Ver todas
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className='border rounded-lg overflow-hidden'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sesión</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Usuario</TableHead>
                  <TableHead className='text-right'>Total</TableHead>
                  <TableHead className='w-12'></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(!stats.recentSessions || stats.recentSessions.length === 0) ? (
                  <TableRow>
                    <TableCell colSpan={7} className='text-center text-muted-foreground py-8'>
                      No hay sesiones recientes
                    </TableCell>
                  </TableRow>
                ) : (
                  stats.recentSessions.map((item: any) => (
                    <TableRow key={item.id}>
                      <TableCell className='font-medium'>{item.header}</TableCell>
                      <TableCell className='text-muted-foreground'>
                        {item.type}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            item.status === 'Done' ? 'secondary' : 'outline'
                          }
                        >
                          {item.status === 'Done' ? 'Finalizada' : 'En curso'}
                        </Badge>
                      </TableCell>
                      <TableCell>{item.reviewer}</TableCell>
                      <TableCell className='text-right font-medium'>
                        {formatCurrency(item.total)}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant='ghost' size='icon-sm'>
                              <HugeiconsIcon icon={MoreHorizontalCircle01Icon} className='size-4' strokeWidth={2} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align='end'>
                            <DropdownMenuItem>Ver detalles</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            </div>
            {stats.recentSessions && stats.recentSessions.length > 0 && (
              <div className='flex items-center justify-between mt-4 text-sm text-muted-foreground'>
                <div>Mostrando {stats.recentSessions.length} sesión(es) reciente(s)</div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      )}
    </React.Fragment>
  );
}
