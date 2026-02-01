module.exports = [
"[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProductOrderForm
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$lang$2d$store$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/lib/lang-store.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
function ProductOrderForm({ store, product }) {
    const { lang } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$lang$2d$store$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useLang"])();
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [loadingWilayas, setLoadingWilayas] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [loadingCommunes, setLoadingCommunes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [wilayas, setWilayas] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [communes, setCommunes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [formData, setFormData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        nom: "",
        numeroTlf: "",
        wilayaId: "",
        communeId: "",
        adresse: "",
        quantity: 1
    });
    const [errors, setErrors] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let mounted = true;
        const loadWilayas = async ()=>{
            try {
                setLoadingWilayas(true);
                const res = await fetch("/api/wilayas");
                if (!res.ok) return;
                const data = await res.json();
                if (mounted) setWilayas(Array.isArray(data?.data) ? data.data : []);
            } finally{
                if (mounted) setLoadingWilayas(false);
            }
        };
        loadWilayas();
        return ()=>{
            mounted = false;
        };
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let mounted = true;
        const loadCommunes = async ()=>{
            if (!formData.wilayaId) {
                setCommunes([]);
                return;
            }
            try {
                setLoadingCommunes(true);
                const res = await fetch(`/api/communes?wilayaId=${formData.wilayaId}`);
                if (!res.ok) return;
                const data = await res.json();
                if (mounted) setCommunes(Array.isArray(data?.data) ? data.data : []);
            } finally{
                if (mounted) setLoadingCommunes(false);
            }
        };
        loadCommunes();
        return ()=>{
            mounted = false;
        };
    }, [
        formData.wilayaId
    ]);
    const getWilayaLabel = (w)=>lang === "ar" ? w.nameAr || w.name : w.name;
    const getCommuneLabel = (c)=>lang === "ar" ? c.nameAr || c.name : c.name;
    const selectedWilaya = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>wilayas.find((w)=>String(w.id) === formData.wilayaId), [
        wilayas,
        formData.wilayaId
    ]);
    const selectedCommune = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>communes.find((c)=>String(c.id) === formData.communeId), [
        communes,
        formData.communeId
    ]);
    const setField = (name, value)=>{
        setFormData((prev)=>({
                ...prev,
                [name]: value
            }));
        if (errors[name]) setErrors((prev)=>({
                ...prev,
                [name]: ""
            }));
    };
    const handleChange = (e)=>{
        const { name, value } = e.target;
        setField(name, name === "quantity" ? Number(value) : value);
    };
    const validateForm = ()=>{
        const newErrors = {};
        if (!formData.nom.trim()) newErrors.nom = "الاسم مطلوب";
        if (!formData.numeroTlf.trim()) newErrors.numeroTlf = "رقم الهاتف مطلوب";
        else if (!/^[0-9]{10}$/.test(formData.numeroTlf)) {
            newErrors.numeroTlf = "يجب أن يكون رقم الهاتف 10 أرقام";
        }
        if (!formData.wilayaId) newErrors.wilayaId = "الولاية مطلوبة";
        if (!formData.communeId) newErrors.communeId = "البلدية مطلوبة";
        if (!formData.adresse.trim()) newErrors.adresse = "العنوان مطلوب";
        if (!Number.isFinite(formData.quantity) || formData.quantity < 1) {
            newErrors.quantity = "الكمية غير صالحة";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    const handleSubmit = async (e)=>{
        e.preventDefault();
        if (!validateForm()) return;
        setLoading(true);
        try {
            const total = product.price * formData.quantity;
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    storeSubdomain: store.subdomain,
                    customerName: formData.nom,
                    customerPhone: formData.numeroTlf,
                    wilayaId: selectedWilaya?.id,
                    communeId: selectedCommune?.id,
                    wilaya: selectedWilaya ? getWilayaLabel(selectedWilaya) : "",
                    commune: selectedCommune ? getCommuneLabel(selectedCommune) : "",
                    address: formData.adresse,
                    items: [
                        {
                            productId: product.id,
                            name: product.name,
                            price: product.price,
                            quantity: formData.quantity,
                            image: product.featuredImage || null
                        }
                    ],
                    total
                })
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || "فشل إنشاء الطلب");
            }
            const data = await res.json();
            alert(`✅ تم إنشاء الطلب بنجاح!\nرقم الطلب: ${data.orderNumber}`);
        } catch (err) {
            alert(`❌ خطأ: ${err.message}`);
        } finally{
            setLoading(false);
        }
    };
    const outOfStock = product.quantity <= 0;
    const maxQty = product.quantity > 0 ? product.quantity : 1;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
        onSubmit: handleSubmit,
        className: "mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                className: "text-lg font-bold text-slate-900",
                children: "طلب سريع"
            }, void 0, false, {
                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                lineNumber: 180,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "block text-sm font-semibold text-slate-700 mb-2",
                        children: "الاسم *"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 183,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        type: "text",
                        name: "nom",
                        value: formData.nom,
                        onChange: handleChange,
                        className: `w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${errors.nom ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"} focus:ring-2`
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 184,
                        columnNumber: 9
                    }, this),
                    errors.nom && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-red-600 text-xs mt-1",
                        children: errors.nom
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 193,
                        columnNumber: 24
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                lineNumber: 182,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "block text-sm font-semibold text-slate-700 mb-2",
                        children: "رقم الهاتف *"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 197,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        type: "tel",
                        name: "numeroTlf",
                        value: formData.numeroTlf,
                        onChange: handleChange,
                        placeholder: "0123456789",
                        className: `w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${errors.numeroTlf ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"} focus:ring-2`
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 198,
                        columnNumber: 9
                    }, this),
                    errors.numeroTlf && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-red-600 text-xs mt-1",
                        children: errors.numeroTlf
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 208,
                        columnNumber: 30
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                lineNumber: 196,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "block text-sm font-semibold text-slate-700 mb-2",
                        children: "الولاية *"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 212,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        name: "wilayaId",
                        value: formData.wilayaId,
                        onChange: (e)=>{
                            setField("wilayaId", e.target.value);
                            setField("communeId", "");
                        },
                        className: `w-full rounded-xl border px-4 py-3 text-sm bg-white outline-none transition ${errors.wilayaId ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"} focus:ring-2`,
                        disabled: loadingWilayas,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "",
                                children: loadingWilayas ? "جاري التحميل..." : "اختر الولاية"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                                lineNumber: 225,
                                columnNumber: 11
                            }, this),
                            wilayas.map((w)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: w.id,
                                    children: getWilayaLabel(w)
                                }, w.id, false, {
                                    fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                                    lineNumber: 227,
                                    columnNumber: 13
                                }, this))
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 213,
                        columnNumber: 9
                    }, this),
                    errors.wilayaId && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-red-600 text-xs mt-1",
                        children: errors.wilayaId
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 232,
                        columnNumber: 29
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                lineNumber: 211,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "block text-sm font-semibold text-slate-700 mb-2",
                        children: "البلدية *"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 236,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        name: "communeId",
                        value: formData.communeId,
                        onChange: (e)=>setField("communeId", e.target.value),
                        className: `w-full rounded-xl border px-4 py-3 text-sm bg-white outline-none transition ${errors.communeId ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"} focus:ring-2`,
                        disabled: !formData.wilayaId || loadingCommunes,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "",
                                children: !formData.wilayaId ? "اختر الولاية أولاً" : loadingCommunes ? "جاري التحميل..." : "اختر البلدية"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                                lineNumber: 246,
                                columnNumber: 11
                            }, this),
                            communes.map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: c.id,
                                    children: getCommuneLabel(c)
                                }, c.id, false, {
                                    fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                                    lineNumber: 254,
                                    columnNumber: 13
                                }, this))
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 237,
                        columnNumber: 9
                    }, this),
                    errors.communeId && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-red-600 text-xs mt-1",
                        children: errors.communeId
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 259,
                        columnNumber: 30
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                lineNumber: 235,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "block text-sm font-semibold text-slate-700 mb-2",
                        children: "العنوان *"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 263,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        type: "text",
                        name: "adresse",
                        value: formData.adresse,
                        onChange: handleChange,
                        className: `w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${errors.adresse ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"} focus:ring-2`
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 264,
                        columnNumber: 9
                    }, this),
                    errors.adresse && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-red-600 text-xs mt-1",
                        children: errors.adresse
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 273,
                        columnNumber: 28
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                lineNumber: 262,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "block text-sm font-semibold text-slate-700 mb-2",
                        children: "الكمية *"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 277,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        type: "number",
                        name: "quantity",
                        min: 1,
                        max: maxQty,
                        value: formData.quantity,
                        onChange: handleChange,
                        className: `w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${errors.quantity ? "border-red-500 focus:ring-red-200" : "border-slate-200 focus:ring-slate-300"} focus:ring-2`
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 278,
                        columnNumber: 9
                    }, this),
                    errors.quantity && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-red-600 text-xs mt-1",
                        children: errors.quantity
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                        lineNumber: 289,
                        columnNumber: 29
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                lineNumber: 276,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "submit",
                disabled: loading || outOfStock,
                className: "w-full rounded-xl px-4 py-3 font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition",
                style: {
                    backgroundColor: `var(--store-primary, ${store.primaryColor})`
                },
                children: outOfStock ? "غير متوفر حاليا" : loading ? "⏳ جاري معالجة الطلب..." : "✓ تأكيد الطلب"
            }, void 0, false, {
                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
                lineNumber: 292,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductOrderForm.tsx",
        lineNumber: 176,
        columnNumber: 5
    }, this);
}
}),
"[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductGallery.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProductGallery
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
"use client";
;
;
function ProductGallery({ images }) {
    const items = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const cleaned = (images || []).filter(Boolean);
        return cleaned.length > 0 ? cleaned : [
            "/placeholder.png"
        ];
    }, [
        images
    ]);
    const [active, setActive] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const goPrev = ()=>{
        setActive((idx)=>(idx - 1 + items.length) % items.length);
    };
    const goNext = ()=>{
        setActive((idx)=>(idx + 1) % items.length);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-3",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative overflow-hidden rounded-2xl bg-[#f1f1f6] p-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "aspect-[4/3] overflow-hidden rounded-xl bg-white",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                            src: items[active],
                            className: "h-full w-full object-cover"
                        }, void 0, false, {
                            fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductGallery.tsx",
                            lineNumber: 29,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductGallery.tsx",
                        lineNumber: 28,
                        columnNumber: 9
                    }, this),
                    items.length > 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: goPrev,
                                "aria-label": "Previous image",
                                className: "absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-sm shadow-md",
                                children: "‹"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductGallery.tsx",
                                lineNumber: 33,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: goNext,
                                "aria-label": "Next image",
                                className: "absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-sm shadow-md",
                                children: "›"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductGallery.tsx",
                                lineNumber: 40,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductGallery.tsx",
                lineNumber: 27,
                columnNumber: 7
            }, this),
            items.length > 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid grid-cols-6 gap-2",
                children: items.slice(0, 12).map((src, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        onClick: ()=>setActive(idx),
                        className: `aspect-square overflow-hidden rounded-lg border bg-white ${idx === active ? "border-slate-900" : "border-slate-200"}`,
                        "aria-label": `Image ${idx + 1}`,
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                            src: src,
                            className: "h-full w-full object-cover"
                        }, void 0, false, {
                            fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductGallery.tsx",
                            lineNumber: 62,
                            columnNumber: 15
                        }, this)
                    }, `${src}-${idx}`, false, {
                        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductGallery.tsx",
                        lineNumber: 54,
                        columnNumber: 13
                    }, this))
            }, void 0, false, {
                fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductGallery.tsx",
                lineNumber: 52,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/website/ecomerceWebsite/components/storefront/ProductGallery.tsx",
        lineNumber: 26,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=Desktop_website_ecomerceWebsite_components_storefront_ad8355fd._.js.map