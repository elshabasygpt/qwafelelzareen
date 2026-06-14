import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";

export function WhatsAppWidget() {
    const [isVisible, setIsVisible] = useState(false);

    const { data: settings } = useQuery({
        queryKey: ['site-settings'],
        queryFn: api.settings.getAll,
    });

    useEffect(() => {
        // Show widget after a delay for better UX
        const timer = setTimeout(() => setIsVisible(true), 1000);
        return () => clearTimeout(timer);
    }, []);

    // Get settings or use defaults
    const settingsMap = settings?.reduce((acc: any, setting: any) => {
        acc[setting.key] = setting.value;
        return acc;
    }, {}) || {};

    const enabled = settingsMap['whatsapp_enabled'] === 'true';
    const number = settingsMap['whatsapp_number'] || '';
    const message = settingsMap['whatsapp_message'] || 'مرحباً، أريد الاستفسار عن خدماتكم';
    const position = settingsMap['whatsapp_position'] || 'left';
    const tooltip = settingsMap['whatsapp_tooltip'] || 'تواصل معنا عبر واتساب';

    if (!enabled || !number) return null;

    const whatsappUrl = `https://wa.me/${number.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;

    const positionClasses = position === 'right'
        ? 'left-6'
        : 'right-6';

    return (
        <div
            className={`fixed bottom-6 ${positionClasses} z-50 transition-all duration-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
                }`}
        >
            {/* Tooltip */}
            <div className={`absolute bottom-full mb-3 ${position === 'right' ? 'left-0' : 'right-0'} bg-gray-900 text-white px-4 py-2 rounded-lg text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`}>
                {tooltip}
                <div className={`absolute top-full ${position === 'right' ? 'left-4' : 'right-4'} w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900`} />
            </div>

            {/* Button */}
            <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex items-center justify-center w-16 h-16 bg-[#25D366] rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110 animate-pulse-slow"
                aria-label={tooltip}
            >
                {/* Pulse Ring */}
                <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-75 animate-ping" />

                {/* Icon */}
                <MessageCircle className="relative w-8 h-8 text-white" strokeWidth={2} />

                {/* Notification Badge (optional) */}
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold animate-bounce">
                    1
                </span>
            </a>
        </div>
    );
}
