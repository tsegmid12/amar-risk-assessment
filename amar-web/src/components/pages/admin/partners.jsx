
import axios from "axios";
import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {jwtDecode} from "jwt-decode";
import {
  Search,
  Building2,
  Mail,
  MapPin,
  CalendarDays,
  ShieldCheck,
  UserRoundPlus,
  FileText,
  UserPlus,
  Eye,
  X,
  LoaderCircle,
  AlertCircle,
  ChevronRight,
  Users,
  Trash, Pen, Plus, Phone
  
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;
const DAY = 24 * 60 * 60 * 1000;
const filters = ["Бүгд", "Өнөөдөр", "7 хоног", "30 хоног"];

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("mn-MN");
};

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  const colors = {
    red: "bg-red-50 text-red-600",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600"
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
            {value}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            {subtitle}
          </p>
        </div>

        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${colors[color]}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

function OrganizationDetails({ item, onClose }) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="organization-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Building2 size={28} />
            </div>

            <div>
              <h2
                id="organization-title"
                className="text-xl font-bold text-gray-900"
              >
                {item.name}
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Харилцагч байгууллага
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Хаах"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
          >
            <X size={22} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-emerald-50 p-4">
              <ShieldCheck className="text-emerald-600" size={22} />
              <p className="mt-3 text-xs text-gray-500">
                Эрсдэлийн үнэлгээ
              </p>
              <p className="mt-1 text-3xl font-bold text-emerald-700">
                {item.riskCount}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4">
              <FileText className="text-blue-600" size={22} />
              <p className="mt-3 text-xs text-gray-500">
                Үнийн санал
              </p>
              <p className="mt-1 text-3xl font-bold text-blue-700">
                {item.offerCount}
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-bold text-gray-900">
              Байгууллагын мэдээлэл
            </h3>

            <div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
              {[
                { icon: Building2, label: "Нэр", value: item.name },
                { icon: FileText, label: "Регистр", value: item.registrationNumber },
                { icon: Phone, label: "Утас", value: item.phone },
                { icon: Mail, label: "Имэйл", value: item.email },
                { icon: MapPin, label: "Байршил", value: item.address },
                { icon: CalendarDays, label: "Үүсгэсэн огноо", value: formatDate(item.registrationDate) },
                { icon: Users, label: "Үүсгэсэн ажилтан", value: item.createdBy?.email }
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  <span className="flex shrink-0 items-center gap-2 text-sm text-gray-500">
                    <Icon size={17} />
                    {label}
                  </span>

                  <span className="break-all text-right text-sm font-semibold text-gray-800">
                    {value || "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-100 p-5">
          <button
            onClick={onClose}
            className="rounded-xl bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-gray-700"
          >
            Хаах
          </button>
        </div>
      </section>
    </div>
  );
}


function EditOrganization({ item, onClose }) {
  if (!item) return null;

  const [newName, setNewName] = useState(item?.name || "");
  const [newEmail, setNewEmail] = useState(item?.email || "");
  const [newAddress, setNewAddress] = useState(item?.address || "");
  const [newRegisterNumber, setNewRegisterNumber] = useState(item?.registrationNumber || "");
  const [newPhone, setNewPhone] = useState(item?.phone || "");


  const [loading, setLoading] = useState(false);

  const handleUpdateOrganization = async () => {
    setLoading(true);
    try{
      const updatedData = {
        name: newName,
        email: newEmail,
        address: newAddress,
        registrationNumber: newRegisterNumber,
        phone: newPhone
      };

      await axios.put(`${API_URL}/api/v1/organizations/${item._id}`, updatedData, {
        headers: { authorization: `Bearer ${localStorage.getItem('token')}` },
      }); 

      window.location.reload();
    }
    catch(err){
      console.error(err);
    }
    finally{
      setLoading(false);
      onClose();
    }
  }


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="organization-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Building2 size={28} />
            </div>

            <div>
              <h2
                id="organization-title"
                className="text-xl font-bold text-gray-900"
              >
                {item.name}
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Харилцагч байгууллага
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Хаах"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
          >
            <X size={22} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div>
            <h3 className="mb-4 font-bold text-gray-900">
              Байгууллагын мэдээлэл
            </h3>

            <div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
              {[
                { icon: Building2, label: "Нэр", value: newName },
                { icon: FileText, label: "Регистр", value: newRegisterNumber },
                { icon: Phone, label: "Утас", value: newPhone },
                { icon: Mail, label: "Имэйл", value: newEmail },
                { icon: MapPin, label: "Байршил", value: newAddress },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 p-4 "
                >
                  <span className="flex shrink-0 items-center gap-2 text-sm text-gray-500">
                    <Icon size={17} />
                    {label}
                  </span>

                 <input
                  type="text"
                  onChange={(e) => {
                    if (label === "Нэр") setNewName(e.target.value);
                    if (label === "Имэйл") setNewEmail(e.target.value);
                    if (label === "Байршил") setNewAddress(e.target.value);
                    if (label === "Регистр") setNewRegisterNumber(e.target.value);
                    if (label === "Утас") setNewPhone(e.target.value);
                  }}
                  value={value || ''}
                  className="break-all text-right text-sm font-semibold text-gray-800 p-1 border border-gray-200 rounded-lg outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-100 p-5">
          <button
            onClick={onClose}
            className="border border-gray-500 rounded-xl text-gray-700 px-6 py-2.5 text-sm font-semibold  hover:bg-gray-200"
          >
            Хаах
          </button>
          <button 
            onClick={handleUpdateOrganization}
            className="ml-3 rounded-xl bg-red-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
          >
            Хадгалах
          </button>

        </div>
      </section>
    </div>
  );
}

const Collab = ({collab, onClose, items}) => {
  const [collabName, setCollabName] = useState("");
  const [collabs, setCollabs] = useState([]);
  const [error, setError] = useState("");

  const handleRemoveCollab = async (collabEmail) => {
    if(!window.confirm("Та энэ хамтрагчийг устгахдаа итгэлтэй байна уу?")){
      return
    }
    try{
      if(!items) return;
      await axios.put(`${API_URL}/api/v1/organizations/${items}/collaborators/remove`, { email: collabEmail }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });


      setCollabs(collabs.filter(c => c.email !== collabEmail));
    }
    catch(err){
      setError(err.response?.data?.message || err.message || "Хамтрагч устгахад алдаа гарлаа.");
    }
  }


  const handleUpdateCollab = async () => {
    try{
      if(!items) return;
      const response = await axios.put(`${API_URL}/api/v1/organizations/${items}/collaborators`, { email: collabName }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setCollabName("");
      setError("");
      setCollabs([...collabs, {_id: response.data?._id, email: response.data?.email || collabName}]);

    }
    catch(err){
      setError(err.response?.data?.message || err.message || "Хамтрагч нэмэхэд алдаа гарлаа.");
    }
  }

  useEffect(() => {
    const fetchCollaborators = async () => {
      try{
        if(!items) return;
        const response = await axios.get(`${API_URL}/api/v1/organizations/${items}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
       setCollabs(response.data.collaborators || []);
      }
      catch(err){
        setError(err.response?.data?.message || err.message || "Хамтрагчийн мэдээлэл татахад алдаа гарлаа.");
      }
    }
    fetchCollaborators();
  },[items])
  

  if(!collab) return null;


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg animate-in fade-in zoom-in-95 rounded-2xl bg-white p-6 shadow-2xl duration-200">

        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Хамтрагч нэмэх
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Хамтран ажиллах хэрэглэгчийн имэйл оруулна уу.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Input */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            value={collabName}
            onChange={(e) => setCollabName(e.target.value)}
            placeholder="Хамтрагчийн имэйл..."
            className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />

          <button
            type="button"
            onClick={handleUpdateCollab}
            disabled={!collabName.trim()}
            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-md active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
          >
            <Plus size={18} />
            Нэмэх
          </button>
        </div>

        <div>
          <p className="text-sm text-gray-500 mt-2">
            {collabs.length} хамтрагч байна
          </p>
          {collabs.map((collab) => (
            <div className="flex items-center justify-between gap-2 rounded-xl px-4 py-3 mt-2" key={collab._id}>
              <p key={collab._id} className="text-sm text-gray-500">
                {collab.email}
              </p>
              <button onClick={() => handleRemoveCollab(collab.email)} className="text-red-500 duration-300 hover:text-red-600 hover:scale-110 cursor-pointer">
                <Trash size={18} />
              </button>
            </div>
          ))}

        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
          <ShieldCheck size={15} />
          <span>Зөвхөн Амар даатгалын ажилчид хандах эрхтэй.</span>
        </div>

        <div>
          {error && <p className="mt-4 bg-red-50 border border-red-100 rounded-xl py-2 px-3 text-sm text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  )
}

export default function Organizations() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("Бүгд");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedItem, setSelectedItem] = useState(null);
  const [editOrg, setEditOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [extendCollab, setExtendCollab] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [decodedToken, setDecodedToken] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const token = localStorage.getItem("token");
    setDecodedToken(token ? jwtDecode(token) : null);

    const fetchOrganizations = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        const response = await axios.get(
          `${API_URL}/api/v1/organizations`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        );

        const data = Array.isArray(response.data)
          ? response.data
          : response.data?.organizations ?? response.data?.data;

        if (!Array.isArray(data)) {
          throw new Error("Байгууллагын мэдээлэл буруу бүтэцтэй байна.");
        }

        const normalized = data.map((item) => ({
          ...item,
          id: item._id,
          name: item.name || "Нэргүй байгууллага",
          email: item.email || "",
          address: item.address || item.location || "",
          riskAssessmentId: item.riskAssessmentId?._id ?? item.riskAssessmentId,
          priceOfferId: item.priceOfferId?._id ?? item.priceOfferId,
          riskCount: item.riskAssessmentId ? 1 : 0,
          offerCount: item.priceOfferId ? 1 : 0,
          registrationDate: item.registrationDate || item.createdAt,
          timestamp: new Date(
            item.registrationDate || item.createdAt || 0
          ).getTime() || 0
        }));

        setItems(normalized);

      } catch (err) {
        if (controller.signal.aborted) return;

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/admin/login", { replace: true });
          return;
        }

        setError(
          err.response?.data?.message ||
          err.message ||
          "Мэдээлэл татахад алдаа гарлаа."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchOrganizations();

    return () => controller.abort();
  }, [navigate, retry]);

  const handleDelete = async (id) => {
    if (!window.confirm("Та энэ байгууллагыг устгахдаа итгэлтэй байна уу?")) {
      return;
    }

    try{
      const response = await axios.delete(`${API_URL}/api/v1/organizations/${id}`, {
        headers: {Authorization: `Bearer ${localStorage.getItem('token')}`},
      })

      navigate(0);
    }
    catch(err){
      setError(err.response?.data?.message || err.message || "Байгууллага устгахад алдаа гарлаа.");
    }
  }

  const stats = useMemo(() => {
    const now = Date.now();

    return {
      total: items.length,
      newCount: items.filter((item) =>
        item.timestamp > 0 &&
        now - item.timestamp >= 0 &&
        now - item.timestamp <= 7 * DAY
      ).length,
      riskCount: items.reduce((sum, item) => sum + item.riskCount, 0),
      offerCount: items.reduce((sum, item) => sum + item.offerCount, 0)
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const now = Date.now();

    return items
      .filter((item) => {
        const text = [
          item.name,
          item.email,
          item.address,
          item.registerNumber
        ].filter(Boolean).join(" ").toLowerCase();

        if (!text.includes(query)) return false;

        const age = now - item.timestamp;

        if (selectedFilter === "Өнөөдөр") {
          return item.timestamp > 0 &&
            new Date(item.timestamp).toDateString() ===
            new Date().toDateString();
        }

        if (selectedFilter === "7 хоног") {
          return age >= 0 && age <= 7 * DAY;
        }

        if (selectedFilter === "30 хоног") {
          return age >= 0 && age <= 30 * DAY;
        }

        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "oldest":
            return a.timestamp - b.timestamp;
          case "name":
            return a.name.localeCompare(b.name, "mn");
          case "risks":
            return b.riskCount - a.riskCount;
          case "offers":
            return b.offerCount - a.offerCount;
          default:
            return b.timestamp - a.timestamp;
        }
      });
  }, [items, searchTerm, selectedFilter, sortBy]);

  return (
    <main className="min-h-screen bg-[#f7f8fa]">
      <div className="mx-auto w-full min-w-0 space-y-7 p-4 sm:p-6 md:px-8 lg:p-10 lg:pl-85 lg:pr-20">

        {/* Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-600">
              <Building2 size={17} />
              AMAR ADMINISTRATION
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Харилцагч байгууллагууд
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Байгууллагын мэдээлэл, эрсдэлийн үнэлгээ болон
              үнийн саналыг нэг дор хянах.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 shadow-sm">
            <CalendarDays size={18} className="text-red-600" />
            {formatDate(new Date())}
          </div>
        </header>

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Нийт байгууллага"
            value={loading ? "..." : stats.total}
            subtitle="Бүртгэлтэй харилцагчид"
            icon={Building2}
            color="red"
          />

          <StatCard
            title="Шинэ байгууллага"
            value={loading ? "..." : stats.newCount}
            subtitle="Сүүлийн 7 хоногт"
            icon={UserPlus}
            color="blue"
          />

          <StatCard
            title="Эрсдэлийн үнэлгээ"
            value={loading ? "..." : stats.riskCount}
            subtitle="Нийт хийгдсэн үнэлгээ"
            icon={ShieldCheck}
            color="green"
          />

          <StatCard
            title="Үнийн санал"
            value={loading ? "..." : stats.offerCount}
            subtitle="Нийт үүсгэсэн санал"
            icon={FileText}
            color="orange"
          />
        </section>

        {/* Search and filters */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

            <div className="relative w-full xl:max-w-md">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Байгууллага, имэйл, регистр..."
                className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-10 text-sm outline-none focus:border-red-300 focus:ring-4 focus:ring-red-50"
              />

              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  aria-label="Хайлт цэвэрлэх"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  <X size={17} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setSelectedFilter(filter)}
                  className={`rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                    selectedFilter === filter
                      ? "bg-red-600 text-white shadow-sm"
                      : "border border-gray-200 text-gray-600 hover:bg-red-50"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
            <p className="text-sm text-gray-500">
              Нийт <b className="text-gray-900">{filteredItems.length}</b> байгууллага
            </p>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 outline-none"
            >
              <option value="newest">Шинэ нь эхэндээ</option>
              <option value="oldest">Хуучин нь эхэндээ</option>
              <option value="name">Нэрээр эрэмбэлэх</option>
              <option value="risks">Үнэлгээний тоогоор</option>
              <option value="offers">Саналын тоогоор</option>
            </select>
          </div>
        </section>

        {/* Organizations */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 p-5">
            <div>
              <h2 className="font-bold text-gray-900">
                Байгууллагын жагсаалт
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Харилцагч байгууллагуудын нэгдсэн мэдээлэл
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <Building2 size={21} />
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center py-20">
              <LoaderCircle
                size={32}
                className="animate-spin text-red-600"
              />
              <p className="mt-4 text-sm text-gray-500">
                Мэдээлэл ачаалж байна...
              </p>
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <AlertCircle size={32} className="mx-auto text-red-500" />
              <p className="mt-4 text-sm text-gray-600">{error}</p>
              <button
                onClick={() => setRetry((n) => n + 1)}
                className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm text-white"
              >
                Дахин оролдох
              </button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-20 text-center">
              <Building2 size={40} className="mx-auto text-gray-300" />
              <h3 className="mt-4 font-semibold text-gray-800">
                Байгууллага олдсонгүй
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Хайлтын нөхцөлөө өөрчилж үзнэ үү.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-xs font-semibold text-gray-500">
                    <tr>
                      <th className="px-6 py-4">Байгууллага</th>
                      <th className="px-5 py-4">Байршил</th>
                      <th className="px-5 py-4 text-center">Үнэлгээ</th>
                      <th className="px-5 py-4 text-center">Үнийн санал</th>
                      <th className="px-5 py-4">Бүртгэсэн огноо</th>
                      <th className="px-5 py-4 text-center">Үйлдэл</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredItems.map((item) => (
                      <tr
                        key={item.id}
                        className="transition hover:bg-red-50/30"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                              <Building2 size={22} />
                            </div>

                            <div>
                              <p className="font-semibold text-gray-900">
                                {item.name}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                <a href={`https://amardaatgal.vercel.app/${item._id}`} target="_blank" rel="noopener noreferrer" className="mt-0.5 flex items-center gap-1 text-xs text-blue-400 hover:text-red-600">
                                <FileText size={12} />
                                Холбоос нээх
                              </a>
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="flex items-center gap-2 text-sm text-gray-500">
                            <MapPin size={15} />
                            {item.address || "—"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
                              {item.riskCount}
                            </span>
                            <button onClick={() => item.riskAssessmentId ? navigate(`/admin/update-assessment/${item.riskAssessmentId}`) : navigate("/admin/add-risk",  {state: {orgId: item}})} className="inline-flex items-center border border-gray-200 rounded-lg px-2 py-2 text-xs font-semibold text-gray-600 duration-300 hover:scale-110 hover:text-green-600 hover:bg-green-100" >{item.riskAssessmentId ? <Pen size={16}/> : <Plus size={16} className=""/>}</button>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <span className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
                              {item.offerCount}
                            </span>
                            <button onClick={() => item.priceOfferId ? navigate(`/admin/edit-price-offer/${item.priceOfferId}`) : navigate("/admin/price-offers", {state: {orgId: item }})} className="inline-flex items-center border border-gray-200 rounded-lg px-2 py-2 text-xs font-semibold text-gray-600 duration-300 hover:scale-110 hover:text-blue-600 hover:bg-blue-100">{item.priceOfferId ? <Pen size={16} /> : <Plus size={16} className=""/>}</button>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                          {formatDate(item.registrationDate)}
                        </td>

                        <td className="flex px-5 py-4 gap-2 justify-center">
                          <button onClick={() => setEditOrg(item)} className="inline-flex items-center px-3 py-2 text-xs font-semibold text-gray-600 duration-300 hover:scale-110 hover:text-red-600"><Pen size={20} /></button>
                          <button disabled={item.createdBy._id !== decodedToken?.id} onClick={() => {setExtendCollab(true); setSelectedOrg(item._id)}} className="inline-flex items-center px-3 py-2 text-xs font-semibold text-gray-600 duration-300 hover:scale-110 hover:text-blue-600 disabled:text-gray-300" ><UserRoundPlus size={20}/></button>
                          <button onClick={() => setSelectedItem(item)} className="inline-flex items-center px-3 py-2 text-xs font-semibold text-gray-600 duration-300 hover:scale-110 hover:text-red-600"><Eye size={20} /></button>
                          <button onClick={() => handleDelete(item._id)} className="inline-flex items-center px-3 py-2 text-xs font-semibold text-red-500 duration-300 hover:scale-110 hover:text-red-600"><Trash size={20}/></button>                      
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 p-3 md:hidden">
                {filteredItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-red-50 p-3 text-red-600">
                        <Building2 size={23} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="break-words font-bold text-gray-900">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs text-gray-400">
                            <a href={`https://amardaatgal.vercel.app/${item._id}`} target="_blank" rel="noopener noreferrer" className="mt-0.5 flex items-center gap-1 text-xs text-blue-400 hover:text-red-600">
                            <FileText size={12} />
                            Холбоос нээх
                          </a>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className=" flex justify-between rounded-xl bg-emerald-50 p-3">
                        <div>
                          <p className="text-xs text-gray-500">Эрсдэлийн үнэлгээ</p>
                          <p className="mt-1 text-xl font-bold text-emerald-700">
                            {item.riskCount}
                          </p>
                        </div>
                        
                        <button onClick={() => item.riskAssessmentId ? navigate(`/admin/update-assessment/${item.riskAssessmentId}`) : navigate("/admin/add-risk",  {state: {orgId: item}})} className="inline-flex items-center border border-gray-200 rounded-lg px-2 py-2 text-xs font-semibold text-gray-600 duration-300 hover:scale-110 hover:text-green-600 hover:bg-green-100" >{item.riskAssessmentId ? <Pen size={16}/> : <Plus size={16} className=""/>}</button>
                      </div>

                      <div className="flex justify-between rounded-xl bg-blue-50 p-3">
                        <div>
                          <p className="text-xs text-gray-500">Үнийн санал</p>
                          <p className="mt-1 text-xl font-bold text-blue-700">
                            {item.offerCount}
                          </p>
                        </div>
                        <button onClick={() => item.priceOfferId ? navigate(`/admin/edit-price-offer/${item.priceOfferId}`) : navigate("/admin/price-offers", {state: {orgId: item }})} className="inline-flex items-center border border-gray-200 rounded-lg px-2 py-2 text-xs font-semibold text-gray-600 duration-300 hover:scale-110 hover:text-blue-600 hover:bg-blue-100">{item.priceOfferId ? <Pen size={16} /> : <Plus size={16} className=""/>}</button>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                      <span className="text-xs text-gray-400">
                        {formatDate(item.registrationDate)}
                      </span>
                      <div className="flex gap-2">
                        <button onClick={() => setEditOrg(item)} className="inline-flex items-center px-3 py-2  font-semibold text-blue-600 duration-300 hover:scale-110 hover:text-red-600">Засах</button>


                        <button
                          onClick={() => setSelectedItem(item)}
                          className="flex items-center gap-1 text-sm font-semibold text-red-600"
                        >
                          Дэлгэрэнгүй
                          <ChevronRight size={17} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          <div className="border-t border-gray-100 bg-gray-50 px-5 py-3 text-xs text-gray-400">
            Нийт {items.length} байгууллагын бүртгэл
          </div>
        </section>
      </div>
      <EditOrganization
        item={editOrg}
        onClose={() => setEditOrg(null)}
      />
      <Collab  collab={extendCollab} onClose={() => setExtendCollab(false)} items={selectedOrg} />
      <OrganizationDetails
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
      
    </main>
  );
}
