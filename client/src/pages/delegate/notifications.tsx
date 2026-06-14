import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Bell, CheckCircle, Users, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/utils/formatDate";

interface Notification {
    id: number;
    type: string;
    title: string;
    message: string;
    isRead: number;
    relatedId?: number;
    createdAt: string;
}

async function fetchNotifications(): Promise<Notification[]> {
    const res = await fetch("/api/delegate/notifications", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الإشعارات");
    return res.json();
}

async function markAsRead(id: number) {
    const res = await fetch(`/api/delegate/notifications/${id}/read`, {
        method: "PUT",
        credentials: "include",
    });
    if (!res.ok) throw new Error("فشل في تحديث الإشعار");
    return res.json();
}

export default function Notifications() {
    const queryClient = useQueryClient();

    const { data: notifications = [], isLoading } = useQuery({
        queryKey: ['delegate-notifications'],
        queryFn: fetchNotifications,
    });

    const markMutation = useMutation({
        mutationFn: markAsRead,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['delegate-notifications'] });
            queryClient.invalidateQueries({ queryKey: ['delegate-me'] });
        }
    });

    const getIcon = (type: string) => {
        switch (type) {
            case 'new_pilgrim':
                return <Users className="h-5 w-5 text-blue-500" />;
            case 'status_change':
                return <CheckCircle className="h-5 w-5 text-green-500" />;
            case 'payment':
                return <Wallet className="h-5 w-5 text-orange-500" />;
            default:
                return <Bell className="h-5 w-5 text-gray-500" />;
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <Bell className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold">الإشعارات</h1>
                {notifications.filter(n => !n.isRead).length > 0 && (
                    <Badge className="bg-red-500">
                        {notifications.filter(n => !n.isRead).length} جديد
                    </Badge>
                )}
            </div>

            {notifications.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                        <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>لا توجد إشعارات</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {notifications.map((notification) => (
                        <Card
                            key={notification.id}
                            className={notification.isRead ? "opacity-75" : "border-primary/30 bg-primary/5"}
                        >
                            <CardContent className="p-4">
                                <div className="flex items-start gap-4">
                                    <div className="mt-1">
                                        {getIcon(notification.type)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-semibold">{notification.title}</h3>
                                            <span className="text-xs text-muted-foreground">
                                                {formatDateTime(notification.createdAt)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                                    </div>
                                    {!notification.isRead && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => markMutation.mutate(notification.id)}
                                            disabled={markMutation.isPending}
                                        >
                                            تم القراءة
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
