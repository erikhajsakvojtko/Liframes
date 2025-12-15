
import {
    Activity, Book, Camera, Calendar, CheckSquare, Circle, Cloud, Code, Coffee, Database,
    File, Film, Flag, Folder, Heart, Home, Image as ImageIcon, Layers, Layout, List, Lock,
    Mail, Map, Mic, Music, Paperclip, Phone, PieChart, Play, Plus, Power, Printer, Radio,
    Save, Search, Settings, Share, Shield, ShoppingCart, Smile, Star, Table, Tag,
    Terminal, Trash, Truck, Tv, Upload, User, Video, Watch, Wifi, Zap, Hexagon, Cross,
    CreditCard, Dumbbell, Utensils, Box
} from "lucide-react";

export const ICONS: Record<string, any> = {
    Activity, Book, Camera, Calendar, CheckSquare, Circle, Cloud, Code, Coffee, Database,
    File, Film, Flag, Folder, Heart, Home, ImageIcon, Layers, Layout, List, Lock,
    Mail, Map, Mic, Music, Paperclip, Phone, PieChart, Play, Plus, Power, Printer, Radio,
    Save, Search, Settings, Share, Shield, ShoppingCart, Smile, Star, Table, Tag,
    Terminal, Trash, Truck, Tv, Upload, User, Video, Watch, Wifi, Zap, Hexagon, Cross,
    CreditCard, Dumbbell, Utensils, Box
};

export function getIcon(name: string) {
    return ICONS[name] || Box;
}
