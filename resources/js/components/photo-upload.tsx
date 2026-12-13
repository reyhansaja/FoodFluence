import { Label } from '@/components/ui/label';
import { ImagePlus, X } from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';

type PhotoUploadProps = {
    name?: string;
    label: string;
    hint?: string;
    max?: number;
    error?: string;
};

type Preview = {
    file: File;
    url: string;
};

/**
 * Unggah hingga `max` foto (default 3). Input tetap uncontrolled agar file
 * otomatis ikut terkirim saat <Form> Inertia melakukan submit (FormData).
 */
export default function PhotoUpload({
    name = 'photos[]',
    label,
    hint,
    max = 3,
    error: serverError,
}: PhotoUploadProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [previews, setPreviews] = useState<Preview[]>([]);
    const [error, setError] = useState<string | null>(null);

    // Bersihkan object URL saat komponen dilepas untuk menghindari memory leak.
    useEffect(() => {
        return () => {
            previews.forEach((preview) => URL.revokeObjectURL(preview.url));
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const input = event.target;
        const selected = Array.from(input.files ?? []);

        if (selected.length === 0) {
            setPreviews([]);
            setError(null);

            return;
        }

        let files = selected;

        if (files.length > max) {
            setError(
                `Maksimal ${max} foto. Hanya ${max} foto pertama yang dipakai.`,
            );
            files = files.slice(0, max);

            // Sinkronkan FileList asli agar sesuai dengan batas maksimum.
            const transfer = new DataTransfer();
            files.forEach((file) => transfer.items.add(file));
            input.files = transfer.files;
        } else {
            setError(null);
        }

        previews.forEach((preview) => URL.revokeObjectURL(preview.url));
        setPreviews(
            files.map((file) => ({
                file,
                url: URL.createObjectURL(file),
            })),
        );
    };

    const removeAt = (index: number) => {
        const remaining = previews.filter((_, i) => i !== index);
        const transfer = new DataTransfer();
        remaining.forEach((preview) => transfer.items.add(preview.file));

        if (inputRef.current) {
            inputRef.current.files = transfer.files;
        }

        URL.revokeObjectURL(previews[index].url);
        setPreviews(remaining);
        setError(null);
    };

    return (
        <div className="space-y-2">
            <Label className="text-sm font-medium text-[#475569]">
                {label}
            </Label>

            <input
                ref={inputRef}
                type="file"
                name={name}
                accept="image/jpeg,image/jpg,image/png,image/webp"
                multiple
                onChange={handleChange}
                className="hidden"
                id={`photo-upload-${label.replace(/\s+/g, '-').toLowerCase()}`}
            />

            <div className="grid grid-cols-3 gap-3">
                {previews.map((preview, index) => (
                    <div
                        key={preview.url}
                        className="group relative aspect-square overflow-hidden rounded-xl border border-[#E2E8F0]"
                    >
                        <img
                            src={preview.url}
                            alt={`Pratinjau ${index + 1}`}
                            className="h-full w-full object-cover"
                        />
                        <button
                            type="button"
                            onClick={() => removeAt(index)}
                            className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white opacity-0 transition group-hover:opacity-100"
                            aria-label="Hapus foto"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </div>
                ))}

                {previews.length < max && (
                    <label
                        htmlFor={`photo-upload-${label.replace(/\s+/g, '-').toLowerCase()}`}
                        className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-[#94A3B8] transition hover:border-[#059669] hover:text-[#059669]"
                    >
                        <ImagePlus className="h-6 w-6" />
                        <span className="text-xs">
                            {previews.length}/{max}
                        </span>
                    </label>
                )}
            </div>

            {hint && <p className="text-xs text-[#94A3B8]">{hint}</p>}
            {(error || serverError) && (
                <p className="text-sm text-[#EF4444]">{error || serverError}</p>
            )}
        </div>
    );
}
