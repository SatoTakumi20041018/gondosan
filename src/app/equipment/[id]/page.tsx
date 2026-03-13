'use client';
import EquipmentDetail from '@/components/EquipmentDetail';
import { useParams } from 'next/navigation';
export default function EquipmentDetailPage() { const params = useParams(); return <EquipmentDetail equipmentId={params.id as string} />; }
