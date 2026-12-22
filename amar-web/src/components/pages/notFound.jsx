
import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-red-600 px-4 text-center">
            <h1 className="text-[120px] md:text-[180px] font-black text-white leading-none">
                404
            </h1>

            <h2 className="mt-4 text-3xl md:text-4xl font-bold text-white">
                Хуудас олдсонгүй
            </h2>

            <p className="mt-4 max-w-md text-red-100 text-base md:text-lg">
                Уучлаарай, таны хайсан хуудас олдсонгүй.
                Хуудас устгагдсан эсвэл буруу холбоос ашигласан байж магадгүй.
            </p>

            <Link
                to="/"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3 font-semibold text-red-600 shadow-lg transition hover:bg-red-50 hover:scale-105"
            >
                ← Нүүр хуудас руу буцах
            </Link>
        </div>
    );
}
