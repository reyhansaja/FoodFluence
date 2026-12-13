import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useEffect, useState } from 'react';

type RegionItem = {
    id: string;
    name: string;
};

type RegionSelectorProps = {
    province?: string;
    city?: string;
    district?: string;
    village?: string;
    onChange: (values: {
        province: string;
        city: string;
        district: string;
        village: string;
    }) => void;
};

export default function RegionSelector({
    province: initialProvince,
    city: initialCity,
    district: initialDistrict,
    village: initialVillage,
    onChange,
}: RegionSelectorProps) {
    const [provinces, setProvinces] = useState<RegionItem[]>([]);
    const [cities, setCities] = useState<RegionItem[]>([]);
    const [districts, setDistricts] = useState<RegionItem[]>([]);
    const [villages, setVillages] = useState<RegionItem[]>([]);

    const [selectedProvinceId, setSelectedProvinceId] = useState('');
    const [selectedCityId, setSelectedCityId] = useState('');
    const [selectedDistrictId, setSelectedDistrictId] = useState('');

    const [currentProvince, setCurrentProvince] = useState(
        initialProvince || '',
    );
    const [currentCity, setCurrentCity] = useState(initialCity || '');
    const [currentDistrict, setCurrentDistrict] = useState(
        initialDistrict || '',
    );
    const [currentVillage, setCurrentVillage] = useState(initialVillage || '');

    const loadRegions = (
        path: string,
        setter: (items: RegionItem[]) => void,
    ) => {
        fetch(path)
            .then((res) => res.json())
            .then((data: RegionItem[]) => setter(data))
            .catch(() => setter([]));
    };

    useEffect(() => {
        loadRegions('/api/regions/provinces', setProvinces);
    }, []);

    useEffect(() => {
        if (selectedProvinceId) {
            loadRegions(
                `/api/regions/regencies/${selectedProvinceId}`,
                setCities,
            );
            setDistricts([]);
            setVillages([]);
        }
    }, [selectedProvinceId]);

    useEffect(() => {
        if (selectedCityId) {
            loadRegions(
                `/api/regions/districts/${selectedCityId}`,
                setDistricts,
            );
            setVillages([]);
        }
    }, [selectedCityId]);

    useEffect(() => {
        if (selectedDistrictId) {
            loadRegions(
                `/api/regions/villages/${selectedDistrictId}`,
                setVillages,
            );
        }
    }, [selectedDistrictId]);

    const handleProvinceChange = (id: string) => {
        const name = provinces.find((p) => p.id === id)?.name || '';
        setSelectedProvinceId(id);
        setCurrentProvince(name);
        setCurrentCity('');
        setCurrentDistrict('');
        setCurrentVillage('');
        onChange({ province: name, city: '', district: '', village: '' });
    };

    const handleCityChange = (id: string) => {
        const name = cities.find((c) => c.id === id)?.name || '';
        setSelectedCityId(id);
        setCurrentCity(name);
        setCurrentDistrict('');
        setCurrentVillage('');
        onChange({
            province: currentProvince,
            city: name,
            district: '',
            village: '',
        });
    };

    const handleDistrictChange = (id: string) => {
        const name = districts.find((d) => d.id === id)?.name || '';
        setSelectedDistrictId(id);
        setCurrentDistrict(name);
        setCurrentVillage('');
        onChange({
            province: currentProvince,
            city: currentCity,
            district: name,
            village: '',
        });
    };

    const handleVillageChange = (id: string) => {
        const name = villages.find((v) => v.id === id)?.name || '';
        setCurrentVillage(name);
        onChange({
            province: currentProvince,
            city: currentCity,
            district: currentDistrict,
            village: name,
        });
    };

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1">
                <label className="text-xs font-semibold text-[#475569] uppercase">
                    Provinsi
                </label>
                <Select onValueChange={handleProvinceChange} defaultValue="">
                    <SelectTrigger className="h-11">
                        <SelectValue
                            placeholder={currentProvince || 'Pilih Provinsi'}
                        />
                    </SelectTrigger>
                    <SelectContent>
                        {provinces.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                                {p.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-1">
                <label className="text-xs font-semibold text-[#475569] uppercase">
                    Kota/Kabupaten
                </label>
                <Select
                    onValueChange={handleCityChange}
                    disabled={!selectedProvinceId}
                    defaultValue=""
                >
                    <SelectTrigger className="h-11">
                        <SelectValue
                            placeholder={currentCity || 'Pilih Kota/Kabupaten'}
                        />
                    </SelectTrigger>
                    <SelectContent>
                        {cities.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                                {c.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-1">
                <label className="text-xs font-semibold text-[#475569] uppercase">
                    Kecamatan
                </label>
                <Select
                    onValueChange={handleDistrictChange}
                    disabled={!selectedCityId}
                    defaultValue=""
                >
                    <SelectTrigger className="h-11">
                        <SelectValue
                            placeholder={currentDistrict || 'Pilih Kecamatan'}
                        />
                    </SelectTrigger>
                    <SelectContent>
                        {districts.map((d) => (
                            <SelectItem key={d.id} value={d.id}>
                                {d.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-1">
                <label className="text-xs font-semibold text-[#475569] uppercase">
                    Kelurahan/Desa
                </label>
                <Select
                    onValueChange={handleVillageChange}
                    disabled={!selectedDistrictId}
                    defaultValue=""
                >
                    <SelectTrigger className="h-11">
                        <SelectValue
                            placeholder={
                                currentVillage || 'Pilih Kelurahan/Desa'
                            }
                        />
                    </SelectTrigger>
                    <SelectContent>
                        {villages.map((v) => (
                            <SelectItem key={v.id} value={v.id}>
                                {v.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
