import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Package, Upload, LayoutGrid, List, Pencil } from 'lucide-react';

const ADMIN_KEY = import.meta.env.VITE_ADMIN_KEY || 'Mahi@admin2026';
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

const createEmptyColorway = () => ({
    name: '',
    variantIds: { S: '', M: '', L: '', XL: '', XXL: '' },
    files: {
        frontMockup: null,
        backMockup: null,
        pocketMockup: null,
        sideMockup: null,
        videoMockup: null
    }
});

const AdminPage = () => {
    const { token } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('list'); // 'list' or 'add'
    
    // Form State
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        originalPrice: '',
        discountedPrice: '',
        comboEligible: 'false',
        frontPlacement: 'none',
        backPlacement: 'none',
        gender: 'unisex',
        fit: '',
        sizes: SIZES
    });
    const [colorways, setColorways] = useState([createEmptyColorway()]);
    const [comboConfig, setComboConfig] = useState({
        active: true,
        requiredQty: 3,
        discountType: 'fixed',
        fixedPrice: '',
        percentage: ''
    });
    const [savingCombo, setSavingCombo] = useState(false);
    const [frontDesignFile, setFrontDesignFile] = useState(null);
    const [backDesignFile, setBackDesignFile] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // Banner State
    const [bannerSlots, setBannerSlots] = useState([
        { slot: 1, file: null, currentUrl: null },
        { slot: 2, file: null, currentUrl: null },
        { slot: 3, file: null, currentUrl: null }
    ]);
    const [bannerUploading, setBannerUploading] = useState(false);

    // Edit Form State
    const [editingProduct, setEditingProduct] = useState(null);
    const [editFormData, setEditFormData] = useState(null);
    const [editColorways, setEditColorways] = useState([]);
    const [editFrontDesignFile, setEditFrontDesignFile] = useState(null);
    const [editBackDesignFile, setEditBackDesignFile] = useState(null);
    const [editSubmitting, setEditSubmitting] = useState(false);

    useEffect(() => {
        fetchProducts();
        fetchComboConfig();
    }, [token]);

    useEffect(() => {
        fetch('http://localhost:5000/api/banners')
            .then(r => r.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setBannerSlots(prev => prev.map(s => {
                        const found = data.find(b => b.slot === s.slot);
                        return found ? { ...s, currentUrl: found.imageUrl } : s;
                    }));
                }
            })
            .catch(() => {});
    }, []);

    const fetchComboConfig = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/combo');
            if (res.data) {
                setComboConfig({
                    active: res.data.active ?? true,
                    requiredQty: res.data.requiredQty ?? 3,
                    discountType: res.data.discountType ?? 'fixed',
                    fixedPrice: res.data.fixedPrice ?? '',
                    percentage: res.data.percentage ?? ''
                });
            }
        } catch (err) {
            console.error('Fetch combo error', err);
        }
    };

    const handleComboSubmit = async (e) => {
        e.preventDefault();
        setSavingCombo(true);
        try {
            await axios.post('http://localhost:5000/api/combo/update', comboConfig, {
                headers: { 'x-admin-key': ADMIN_KEY }
            });
            alert('Combo discount configuration updated successfully!');
        } catch (err) {
            alert(err.response?.data?.message || err.message || 'Error updating combo config');
        } finally {
            setSavingCombo(false);
        }
    };

    const fetchProducts = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/admin/products', {
                headers: { 'x-admin-key': ADMIN_KEY }
            });
            setProducts(res.data);
        } catch (err) {
            console.error('Fetch error', err);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSizeToggle = (size) => {
        const updatedSizes = formData.sizes.includes(size)
            ? formData.sizes.filter(s => s !== size)
            : [...formData.sizes, size];
        setFormData({ ...formData, sizes: updatedSizes });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.fit) {
            alert("Please select fit");
            return;
        }
        if (!frontDesignFile) {
            alert("Front design file is required");
            return;
        }
        if (colorways.some((cw) => !cw.name.trim())) {
            alert("Please provide a color name for each colorway");
            return;
        }
        if (colorways.some((cw) => !cw.files.frontMockup)) {
            alert("Front mockup is required for every colorway");
            return;
        }

        setSubmitting(true);
        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (key === 'sizes') {
                data.append(key, JSON.stringify(formData[key]));
            } else {
                data.append(key, formData[key]);
            }
        });
        // Set price to be equal to discountedPrice for schema compatibility
        data.append('price', formData.discountedPrice);
        data.append('colorways', JSON.stringify(
            colorways.map((cw) => ({
                name: cw.name,
                variantIds: cw.variantIds
            }))
        ));
        data.append('frontPlacement', formData.frontPlacement);
        data.append('backPlacement', formData.backPlacement);
        data.append('frontDesign', frontDesignFile);
        if (backDesignFile) data.append('backDesign', backDesignFile);
        colorways.forEach((cw, index) => {
            if (cw.files.frontMockup) data.append(`colorway_${index}_frontMockup`, cw.files.frontMockup);
            if (cw.files.backMockup) data.append(`colorway_${index}_backMockup`, cw.files.backMockup);
            if (cw.files.pocketMockup) data.append(`colorway_${index}_pocketMockup`, cw.files.pocketMockup);
            if (cw.files.sideMockup) data.append(`colorway_${index}_sideMockup`, cw.files.sideMockup);
            if (cw.files.videoMockup) data.append(`colorway_video_${index}`, cw.files.videoMockup);
        });

        try {
            await axios.post('http://localhost:5000/api/admin/add-product', data, {
                headers: {
                    'x-admin-key': ADMIN_KEY,
                    'Content-Type': 'multipart/form-data'
                }
            });
            alert('Product added successfully!');
            setFormData({ name: '', description: '', originalPrice: '', discountedPrice: '', comboEligible: 'false', frontPlacement: 'none', backPlacement: 'none', gender: 'unisex', fit: 'oversized', sizes: SIZES });
            setColorways([createEmptyColorway()]);
            setFrontDesignFile(null);
            setBackDesignFile(null);
            setView('list');
            fetchProducts();
        } catch (err) {
            const msg = err.response?.data?.message || err.message || 'Error adding product';
            console.error('Add product failed', err.response?.data || err);
            alert(msg);
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditInputChange = (e) => {
        const { name, value } = e.target;
        setEditFormData({ ...editFormData, [name]: value });
    };

    const handleEditSizeToggle = (size) => {
        const updatedSizes = editFormData.sizes.includes(size)
            ? editFormData.sizes.filter(s => s !== size)
            : [...editFormData.sizes, size];
        setEditFormData({ ...editFormData, sizes: updatedSizes });
    };

    const addEditColorway = () => {
        setEditColorways((prev) => [...prev, createEmptyColorway()]);
    };

    const removeEditColorway = (index) => {
        setEditColorways((prev) => prev.filter((_, i) => i !== index));
    };

    const updateEditColorwayName = (index, value) => {
        setEditColorways((prev) => prev.map((cw, i) => (i === index ? { ...cw, name: value } : cw)));
    };

    const updateEditColorwayVariant = (index, size, value) => {
        setEditColorways((prev) =>
            prev.map((cw, i) =>
                i === index
                    ? { ...cw, variantIds: { ...cw.variantIds, [size]: value } }
                    : cw
            )
        );
    };

    const updateEditColorwayFile = (index, key, file) => {
        setEditColorways((prev) =>
            prev.map((cw, i) =>
                i === index
                    ? { ...cw, files: { ...cw.files, [key]: file || null } }
                    : cw
            )
        );
    };

    const handleEditSubmit = async (e) => {
      e.preventDefault();
      setEditSubmitting(true);
      const data = new FormData();
      Object.keys(editFormData).forEach(key => {
        if (key === 'sizes') data.append(key, JSON.stringify(editFormData[key]));
        else data.append(key, editFormData[key]);
      });
      // Set price to be equal to discountedPrice for schema compatibility
      data.append('price', editFormData.discountedPrice);
      data.append('colorways', JSON.stringify(editColorways.map(cw => ({ name: cw.name, variantIds: cw.variantIds }))));
      
      if (editFrontDesignFile) data.append('frontDesign', editFrontDesignFile);
      if (editBackDesignFile) data.append('backDesign', editBackDesignFile);

      editColorways.forEach((cw, index) => {
        if (cw.files.frontMockup) data.append(`colorway_${index}_frontMockup`, cw.files.frontMockup);
        if (cw.files.backMockup) data.append(`colorway_${index}_backMockup`, cw.files.backMockup);
        if (cw.files.pocketMockup) data.append(`colorway_${index}_pocketMockup`, cw.files.pocketMockup);
        if (cw.files.sideMockup) data.append(`colorway_${index}_sideMockup`, cw.files.sideMockup);
        if (cw.files.videoMockup) data.append(`colorway_video_${index}`, cw.files.videoMockup);
      });
      
      try {
        await axios.put(`http://localhost:5000/api/admin/products/${editingProduct._id}`, data, {
          headers: { 'x-admin-key': ADMIN_KEY, 'Content-Type': 'multipart/form-data' }
        });
        alert('Product updated successfully!');
        setView('list');
        setEditingProduct(null);
        fetchProducts();
      } catch (err) {
        alert(err.response?.data?.message || 'Update failed');
      } finally {
        setEditSubmitting(false);
      }
    };

    const uploadBanner = async (slot, file) => {
        if (!file) return alert('Please select an image first');
        setBannerUploading(true);
        const fd = new FormData();
        fd.append('slot', slot);
        fd.append('bannerImage', file);
        try {
            const res = await axios.post('http://localhost:5000/api/banners/upload', fd, {
                headers: { 'x-admin-key': ADMIN_KEY, 'Content-Type': 'multipart/form-data' }
            });
            setBannerSlots(prev => prev.map(s =>
                s.slot === slot ? { ...s, currentUrl: res.data.imageUrl, file: null } : s
            ));
            alert(`Banner ${slot} uploaded!`);
        } catch (e) {
            alert('Upload failed: ' + (e.response?.data?.message || e.message));
        } finally {
            setBannerUploading(false);
        }
    };

    const deleteBanner = async (slot) => {
        try {
            await axios.delete(`http://localhost:5000/api/banners/${slot}`, {
                headers: { 'x-admin-key': ADMIN_KEY }
            });
            setBannerSlots(prev => prev.map(s =>
                s.slot === slot ? { ...s, currentUrl: null, file: null } : s
            ));
        } catch (e) {
            alert('Delete failed');
        }
    };

    const addColorway = () => {
        setColorways((prev) => [...prev, createEmptyColorway()]);
    };

    const removeColorway = (index) => {
        setColorways((prev) => prev.filter((_, i) => i !== index));
    };

    const updateColorwayName = (index, value) => {
        setColorways((prev) => prev.map((cw, i) => (i === index ? { ...cw, name: value } : cw)));
    };

    const updateColorwayVariant = (index, size, value) => {
        setColorways((prev) =>
            prev.map((cw, i) =>
                i === index
                    ? { ...cw, variantIds: { ...cw.variantIds, [size]: value } }
                    : cw
            )
        );
    };

    const updateColorwayFile = (index, key, file) => {
        setColorways((prev) =>
            prev.map((cw, i) =>
                i === index
                    ? { ...cw, files: { ...cw.files, [key]: file || null } }
                    : cw
            )
        );
    };

    const deleteProduct = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await axios.delete(`http://localhost:5000/api/admin/products/${id}`, {
                headers: { 'x-admin-key': ADMIN_KEY }
            });
            setProducts(products.filter(p => p._id !== id));
        } catch (err) {
            alert('Delete failed');
        }
    };

    const startEdit = (product) => {
      setEditingProduct(product);
      setEditFormData({
        name: product.name || '',
        description: product.description || '',
        originalPrice: product.originalPrice || '',
        discountedPrice: product.discountedPrice || '',
        gender: product.gender || 'unisex',
        fit: product.fit || 'Oversized',
        frontPlacement: product.frontPlacement || 'front',
        backPlacement: product.backPlacement || 'back',
        sizes: product.sizes || SIZES,
        comboEligible: product.comboEligible ? 'true' : 'false',
      });
      setEditColorways(product.colorways.map(cw => ({
        name: cw.name || '',
        variantIds: cw.variantIds || { S:'', M:'', L:'', XL:'', XXL:'' },
        files: { frontMockup: null, backMockup: null, pocketMockup: null, sideMockup: null, videoMockup: null },
        existingUrls: cw.s3Mockups || {}
      })));
      setEditFrontDesignFile(null); // Clear file input for designs
      setEditBackDesignFile(null); // Clear file input for designs
      setView('edit');
    };

    return (
        <div className="min-h-screen pt-24 pb-20 px-4 max-w-7xl mx-auto">
            {/* Admin Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
                <div>
                    <h1 className="text-6xl font-bebas text-primary-gold tracking-tight uppercase">Admin Dashboard</h1>
                    <p className="text-text-light/40 font-inter uppercase tracking-[0.2em] text-[10px] font-bold">Vāsas · Store Management & Inventory</p>
                </div>
                
                <div className="flex bg-card-bg rounded-xl p-1 border border-[#222]">
                    <button 
                        onClick={() => setView('list')}
                        className={`px-6 py-2 rounded-lg flex items-center gap-2 font-bold text-xs uppercase tracking-widest transition-all ${view === 'list' ? 'bg-primary-gold text-background' : 'text-text-light/40 hover:text-text-light'}`}
                    >
                        <List size={16} /> Products
                    </button>
                    <button
                        onClick={() => setView('add')}
                        className={`px-6 py-2 rounded-lg flex items-center gap-2 font-bold text-xs uppercase tracking-widest transition-all ${view === 'add' ? 'bg-primary-gold text-background' : 'text-text-light/40 hover:text-text-light'}`}
                    >
                        <Plus size={16} /> Add New
                    </button>
                    <button
                        onClick={() => setView('combo')}
                        className={`px-6 py-2 rounded-lg flex items-center gap-2 font-bold text-xs uppercase tracking-widest transition-all ${view === 'combo' ? 'bg-primary-gold text-background' : 'text-text-light/40 hover:text-text-light'}`}
                    >
                        <Package size={16} /> Combo Discount
                    </button>
                    <button
                        onClick={() => setView('banners')}
                        className={`px-6 py-2 rounded-lg flex items-center gap-2 font-bold text-xs uppercase tracking-widest transition-all ${view === 'banners' ? 'bg-primary-gold text-background' : 'text-text-light/40 hover:text-text-light'}`}
                    >
                        Banners
                    </button>
                </div>
            </div>

            {view === 'add' && (
                /* Add Product Form */
                <form onSubmit={handleSubmit} className="max-w-4xl mx-auto bg-card-bg p-10 rounded-[40px] border border-[#222] shadow-2xl">
                    <h2 className="text-3xl font-bebas text-primary-gold tracking-wide uppercase mb-8">Add New Product</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Product Name</label>
                                <input required name="name" value={formData.name} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Original Price ₹ (before discount)</label>
                                <input type="number" name="originalPrice" value={formData.originalPrice} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Discounted Price ₹ (sale price)</label>
                                <input type="number" name="discountedPrice" value={formData.discountedPrice} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Combo Eligible</label>
                                <select name="comboEligible" value={formData.comboEligible} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all">
                                    <option value="false">No (Not Eligible)</option>
                                    <option value="true">Yes (Eligible)</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">
                                    Front Print Placement
                                </label>
                                <select name="frontPlacement" value={formData.frontPlacement} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all">
                                    <option value="none">None</option>
                                    <option value="front">Full Front (Center)</option>
                                    <option value="front_large">Full Front (Large)</option>
                                    <option value="embroidery_chest_left">Pocket / Left Chest</option>
                                    <option value="front_chest">Across Chest</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">
                                    Back Print Placement
                                </label>
                                <select name="backPlacement" value={formData.backPlacement} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all">
                                    <option value="none">None</option>
                                    <option value="back">Full Back (Center)</option>
                                    <option value="back_large">Full Back (Large)</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Gender</label>
                                <select name="gender" value={formData.gender} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all">
                                    <option value="men">Men</option>
                                    <option value="women">Women</option>
                                    <option value="unisex">Unisex</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Fit</label>
                                <select required name="fit" value={formData.fit} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all">
                                    <option value="">Select Fit</option>
                                    <option value="Regular">Regular</option>
                                    <option value="Oversized">Oversized</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Sizes Available</label>
                                <div className="flex gap-2">
                                    {SIZES.map(size => (
                                        <button
                                            key={size}
                                            type="button"
                                            onClick={() => handleSizeToggle(size)}
                                            className={`w-10 h-10 rounded-lg font-bold text-xs transition-all border ${formData.sizes.includes(size) ? 'bg-primary-gold border-primary-gold text-background' : 'bg-transparent border-[#222] text-text-light/40'}`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="md:col-span-2 flex flex-col gap-2">
                            <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Description</label>
                            <textarea name="description" value={formData.description} onChange={handleInputChange} rows="3" className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all resize-none"></textarea>
                        </div>

                        <div className="md:col-span-2 border border-[#222] rounded-2xl p-5 bg-[#0a0a0a] space-y-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm uppercase tracking-widest font-bold text-primary-gold">Colorways</h3>
                                <button
                                    type="button"
                                    onClick={addColorway}
                                    className="text-xs uppercase tracking-widest font-bold px-3 py-2 rounded-lg border border-primary-gold/40 text-primary-gold hover:bg-primary-gold/10"
                                >
                                    Add Colorway
                                </button>
                            </div>

                            {colorways.map((cw, colorwayIndex) => (
                                <div key={colorwayIndex} className="border border-[#222] rounded-xl p-4 bg-black/30 space-y-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <input
                                            required
                                            value={cw.name}
                                            onChange={(e) => updateColorwayName(colorwayIndex, e.target.value)}
                                            placeholder="Color Name (e.g. Charcoal Grey)"
                                            className="w-full bg-[#0a0a0a] border border-[#222] rounded-lg p-3 text-text-light focus:border-primary-gold outline-none transition-all"
                                        />
                                        {colorways.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeColorway(colorwayIndex)}
                                                className="text-accent-saffron hover:text-red-400"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {[
                                            ['frontMockup', 'Front Mockup *'],
                                            ['backMockup', 'Back Mockup'],
                                            ['pocketMockup', 'Pocket Mockup'],
                                            ['sideMockup', 'Side Mockup'],
                                            ['videoMockup', 'Colorway Video (MP4)']
                                        ].map(([fileKey, label]) => (
                                            <div key={fileKey} className="flex flex-col gap-2">
                                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1 flex items-center gap-2">
                                                    <Upload size={12} /> {label}
                                                </label>
                                                <input
                                                    required={fileKey === 'frontMockup'}
                                                    accept={fileKey === 'videoMockup' ? 'video/mp4,video/quicktime' : 'image/*'}
                                                    type="file"
                                                    onChange={(e) => updateColorwayFile(colorwayIndex, fileKey, e.target.files?.[0])}
                                                    className="text-xs text-text-light/40 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#222] file:text-primary-gold hover:file:bg-[#333] cursor-pointer"
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    <div>
                                        <p className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1 mb-3">Qikink SKU by Size</p>
                                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                                            {SIZES.map((size) => (
                                                <div key={size} className="flex flex-col gap-1">
                                                    <span className="text-xs font-bold text-text-light/70">{size}</span>
                                                    <input
                                                        required={formData.sizes.includes(size)}
                                                        value={cw.variantIds[size]}
                                                        onChange={(e) => updateColorwayVariant(colorwayIndex, size, e.target.value)}
                                                        className="bg-[#0a0a0a] border border-[#222] rounded-lg p-2 text-text-light focus:border-primary-gold outline-none text-sm"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-col gap-4">
                            <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1 flex items-center gap-2">
                                <Upload size={12} /> Front Design File 300DPI transparent PNG (factory only) <span className="text-red-400">*</span>
                            </label>
                            <input required accept="image/png,.png" type="file" onChange={(e) => setFrontDesignFile(e.target.files?.[0] || null)} className="text-xs text-text-light/40 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#222] file:text-accent-saffron hover:file:bg-[#333] cursor-pointer" />
                        </div>
                        <div className="flex flex-col gap-4">
                            <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1 flex items-center gap-2">
                                <Upload size={12} /> Back Design File 300DPI transparent PNG (factory only)
                            </label>
                            <input accept="image/png,.png" type="file" onChange={(e) => setBackDesignFile(e.target.files?.[0] || null)} className="text-xs text-text-light/40 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#222] file:text-accent-saffron hover:file:bg-[#333] cursor-pointer" />
                        </div>
                    </div>

                    <button
                        disabled={submitting}
                        className="w-full bg-primary-gold hover:bg-primary-gold/90 text-background font-bold py-5 rounded-2xl mt-12 uppercase tracking-widest text-lg transition-all shadow-xl shadow-primary-gold/10 flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        {submitting ? 'Uploading to S3...' : 'Launch Product'}
                    </button>
                </form>
            )}

            {view === 'edit' && editFormData && (
                /* Edit Product Form */
                <form onSubmit={handleEditSubmit} className="max-w-4xl mx-auto bg-card-bg p-10 rounded-[40px] border border-[#222] shadow-2xl">
                    <h2 className="text-3xl font-bebas text-primary-gold tracking-wide uppercase mb-8">Edit Product</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Product Name</label>
                                <input required name="name" value={editFormData.name} onChange={handleEditInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Original Price ₹ (before discount)</label>
                                <input type="number" name="originalPrice" value={editFormData.originalPrice} onChange={handleEditInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Discounted Price ₹ (sale price)</label>
                                <input type="number" name="discountedPrice" value={editFormData.discountedPrice} onChange={handleEditInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Combo Eligible</label>
                                <select name="comboEligible" value={editFormData.comboEligible} onChange={handleEditInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all">
                                    <option value="false">No (Not Eligible)</option>
                                    <option value="true">Yes (Eligible)</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">
                                    Front Print Placement
                                </label>
                                <select name="frontPlacement" value={editFormData.frontPlacement} onChange={handleEditInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all">
                                    <option value="none">None</option>
                                    <option value="front">Full Front (Center)</option>
                                    <option value="front_large">Full Front (Large)</option>
                                    <option value="embroidery_chest_left">Pocket / Left Chest</option>
                                    <option value="front_chest">Across Chest</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">
                                    Back Print Placement
                                </label>
                                <select name="backPlacement" value={editFormData.backPlacement} onChange={handleEditInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all">
                                    <option value="none">None</option>
                                    <option value="back">Full Back (Center)</option>
                                    <option value="back_large">Full Back (Large)</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Gender</label>
                                <select name="gender" value={editFormData.gender} onChange={handleEditInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all">
                                    <option value="men">Men</option>
                                    <option value="women">Women</option>
                                    <option value="unisex">Unisex</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Fit</label>
                                <select required name="fit" value={editFormData.fit} onChange={handleEditInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all">
                                    <option value="">Select Fit</option>
                                    <option value="Regular">Regular</option>
                                    <option value="Oversized">Oversized</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Sizes Available</label>
                                <div className="flex gap-2">
                                    {SIZES.map(size => (
                                        <button
                                            key={size}
                                            type="button"
                                            onClick={() => handleEditSizeToggle(size)}
                                            className={`w-10 h-10 rounded-lg font-bold text-xs transition-all border ${editFormData.sizes.includes(size) ? 'bg-primary-gold border-primary-gold text-background' : 'bg-transparent border-[#222] text-text-light/40'}`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="md:col-span-2 flex flex-col gap-2">
                            <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Description</label>
                            <textarea name="description" value={editFormData.description} onChange={handleEditInputChange} rows="3" className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all resize-none"></textarea>
                        </div>

                        <div className="md:col-span-2 border border-[#222] rounded-2xl p-5 bg-[#0a0a0a] space-y-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm uppercase tracking-widest font-bold text-primary-gold">Colorways</h3>
                                <button
                                    type="button"
                                    onClick={addEditColorway}
                                    className="text-xs uppercase tracking-widest font-bold px-3 py-2 rounded-lg border border-primary-gold/40 text-primary-gold hover:bg-primary-gold/10"
                                >
                                    Add Colorway
                                </button>
                            </div>

                            {editColorways.map((cw, colorwayIndex) => (
                                <div key={colorwayIndex} className="border border-[#222] rounded-xl p-4 bg-black/30 space-y-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <input
                                            required
                                            value={cw.name}
                                            onChange={(e) => updateEditColorwayName(colorwayIndex, e.target.value)}
                                            placeholder="Color Name (e.g. Charcoal Grey)"
                                            className="w-full bg-[#0a0a0a] border border-[#222] rounded-lg p-3 text-text-light focus:border-primary-gold outline-none transition-all"
                                        />
                                        {editColorways.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeEditColorway(colorwayIndex)}
                                                className="text-accent-saffron hover:text-red-400"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </div>

                                    <p className="text-[10px] text-text-light/30 uppercase tracking-widest mb-2">Leave empty to keep existing • Upload new to replace</p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {[
                                            ['frontMockup', 'Front Mockup *'],
                                            ['backMockup', 'Back Mockup'],
                                            ['pocketMockup', 'Pocket Mockup'],
                                            ['sideMockup', 'Side Mockup'],
                                            ['videoMockup', 'Colorway Video (MP4)']
                                        ].map(([fileKey, label]) => (
                                            <div key={fileKey} className="flex flex-col gap-2">
                                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1 flex items-center gap-2">
                                                    <Upload size={12} /> {label}
                                                </label>
                                                <input
                                                    accept={fileKey === 'videoMockup' ? 'video/mp4,video/quicktime' : 'image/*'}
                                                    type="file"
                                                    onChange={(e) => updateEditColorwayFile(colorwayIndex, fileKey, e.target.files?.[0])}
                                                    className="text-xs text-text-light/40 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#222] file:text-primary-gold hover:file:bg-[#333] cursor-pointer"
                                                />
                                                {fileKey === 'frontMockup' && cw.existingUrls?.frontUrl && (
                                                  <img src={cw.existingUrls.frontUrl} alt="Current front" className="w-16 h-16 rounded-lg object-cover border border-[#333] mt-1" />
                                                )}
                                                {fileKey === 'backMockup' && cw.existingUrls?.backUrl && (
                                                  <img src={cw.existingUrls.backUrl} alt="Current back" className="w-16 h-16 rounded-lg object-cover border border-[#333] mt-1" />
                                                )}
                                                {fileKey === 'pocketMockup' && cw.existingUrls?.pocketUrl && (
                                                  <img src={cw.existingUrls.pocketUrl} alt="Current pocket" className="w-16 h-16 rounded-lg object-cover border border-[#333] mt-1" />
                                                )}
                                                {fileKey === 'sideMockup' && cw.existingUrls?.sideUrl && (
                                                  <img src={cw.existingUrls.sideUrl} alt="Current side" className="w-16 h-16 rounded-lg object-cover border border-[#333] mt-1" />
                                                )}
                                                {fileKey === 'videoMockup' && cw.existingUrls?.videoUrl && (
                                                  <a href={cw.existingUrls.videoUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] text-primary-gold underline mt-1">View current video</a>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    <div>
                                        <p className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1 mb-3">Qikink SKU by Size</p>
                                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                                            {SIZES.map((size) => (
                                                <div key={size} className="flex flex-col gap-1">
                                                    <span className="text-xs font-bold text-text-light/70">{size}</span>
                                                    <input
                                                        required={editFormData.sizes.includes(size)}
                                                        value={cw.variantIds[size]}
                                                        onChange={(e) => updateEditColorwayVariant(colorwayIndex, size, e.target.value)}
                                                        className="bg-[#0a0a0a] border border-[#222] rounded-lg p-2 text-text-light focus:border-primary-gold outline-none text-sm"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-col gap-4">
                            <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1 flex items-center gap-2">
                                <Upload size={12} /> Front Design File 300DPI transparent PNG (factory only) <span className="text-red-400">*</span>
                            </label>
                            <input accept="image/png,.png" type="file" onChange={(e) => setEditFrontDesignFile(e.target.files?.[0] || null)} className="text-xs text-text-light/40 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#222] file:text-accent-saffron hover:file:bg-[#333] cursor-pointer" />
                            {editingProduct?.frontDesignUrl && !editFrontDesignFile && (
                                <div className="mt-2">
                                    <span className="text-[10px] text-text-light/40">Current: </span>
                                    <img src={editingProduct.frontDesignUrl} alt="Current Front Design" className="w-24 h-24 object-contain rounded-md inline-block align-middle" />
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col gap-4">
                            <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1 flex items-center gap-2">
                                <Upload size={12} /> Back Design File 300DPI transparent PNG (factory only)
                            </label>
                            <input accept="image/png,.png" type="file" onChange={(e) => setEditBackDesignFile(e.target.files?.[0] || null)} className="text-xs text-text-light/40 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#222] file:text-accent-saffron hover:file:bg-[#333] cursor-pointer" />
                            {editingProduct?.backDesignUrl && !editBackDesignFile && (
                                <div className="mt-2">
                                    <span className="text-[10px] text-text-light/40">Current: </span>
                                    <img src={editingProduct.backDesignUrl} alt="Current Back Design" className="w-24 h-24 object-contain rounded-md inline-block align-middle" />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-4 mt-12">
                        <button
                            type="button"
                            onClick={() => { setView('list'); setEditingProduct(null); }}
                            className="w-full bg-[#222] hover:bg-[#333] text-text-light font-bold py-5 rounded-2xl uppercase tracking-widest text-lg transition-all shadow-xl shadow-white/5 flex items-center justify-center gap-3"
                        >
                            Cancel
                        </button>
                        <button
                            disabled={editSubmitting}
                            className="w-full bg-primary-gold hover:bg-primary-gold/90 text-background font-bold py-5 rounded-2xl uppercase tracking-widest text-lg transition-all shadow-xl shadow-primary-gold/10 flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            {editSubmitting ? 'Updating Product...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            )}

            {view === 'combo' && (
                /* Combo Discount Form */
                <form onSubmit={handleComboSubmit} className="max-w-4xl mx-auto bg-card-bg p-10 rounded-[40px] border border-[#222] shadow-2xl space-y-6">
                    <h2 className="text-3xl font-bebas text-primary-gold tracking-wide uppercase mb-6">Combo Discount Config</h2>
                    
                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Active</label>
                        <select
                            value={comboConfig.active ? "true" : "false"}
                            onChange={(e) => setComboConfig({ ...comboConfig, active: e.target.value === 'true' })}
                            className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all"
                        >
                            <option value="true">Yes (Active)</option>
                            <option value="false">No (Inactive)</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Required Qty</label>
                        <input
                            required
                            type="number"
                            value={comboConfig.requiredQty}
                            onChange={(e) => setComboConfig({ ...comboConfig, requiredQty: Number(e.target.value) })}
                            className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all"
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Discount Type</label>
                        <select
                            value={comboConfig.discountType}
                            onChange={(e) => setComboConfig({ ...comboConfig, discountType: e.target.value })}
                            className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all"
                        >
                            <option value="fixed">Fixed Price</option>
                            <option value="percentage">Percentage Discount</option>
                        </select>
                    </div>

                    {comboConfig.discountType === 'fixed' && (
                        <div className="flex flex-col gap-2">
                            <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Fixed Price ₹</label>
                            <input
                                required
                                type="number"
                                value={comboConfig.fixedPrice}
                                onChange={(e) => setComboConfig({ ...comboConfig, fixedPrice: Number(e.target.value) })}
                                className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all"
                            />
                        </div>
                    )}

                    {comboConfig.discountType === 'percentage' && (
                        <div className="flex flex-col gap-2">
                            <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Percentage %</label>
                            <input
                                required
                                type="number"
                                value={comboConfig.percentage}
                                onChange={(e) => setComboConfig({ ...comboConfig, percentage: Number(e.target.value) })}
                                className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all"
                            />
                        </div>
                    )}

                    <button
                        disabled={savingCombo}
                        className="w-full bg-primary-gold hover:bg-primary-gold/90 text-background font-bold py-5 rounded-2xl mt-8 uppercase tracking-widest text-lg transition-all shadow-xl shadow-primary-gold/10 flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        {savingCombo ? 'Saving Config...' : 'Save Configuration'}
                    </button>
                </form>
            )}

            {view === 'banners' && (
                <div className="max-w-4xl mx-auto">
                    <p className="text-text-light/40 text-xs uppercase tracking-widest mb-8">
                        Upload 1440 × 500px images. Auto-slides every 5 seconds. Leave slot empty to skip it.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {bannerSlots.map(({ slot, file, currentUrl }) => (
                            <div key={slot} className="bg-[#0a0a0a] border border-[#222] rounded-2xl p-5 flex flex-col gap-4">
                                <p className="text-xs uppercase font-bold tracking-widest text-primary-gold">Banner Slot {slot}</p>
                                {currentUrl ? (
                                    <div className="relative">
                                        <img
                                            src={currentUrl}
                                            alt={`Banner slot ${slot}`}
                                            className="w-full rounded-xl object-cover"
                                            style={{ aspectRatio: '1440/500' }}
                                        />
                                        <button
                                            onClick={() => deleteBanner(slot)}
                                            className="absolute top-2 right-2 w-7 h-7 bg-red-500/80 hover:bg-red-500 rounded-full flex items-center justify-center text-white text-xs"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ) : (
                                    <div
                                        className="w-full rounded-xl border border-dashed border-[#333] flex items-center justify-center text-text-light/20 text-xs uppercase tracking-widest"
                                        style={{ aspectRatio: '1440/500' }}
                                    >
                                        No banner
                                    </div>
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const f = e.target.files?.[0] || null;
                                        setBannerSlots(prev => prev.map(s => s.slot === slot ? { ...s, file: f } : s));
                                    }}
                                    className="text-xs text-text-light/40 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#222] file:text-primary-gold hover:file:bg-[#333] cursor-pointer"
                                />
                                <button
                                    onClick={() => uploadBanner(slot, file)}
                                    disabled={bannerUploading || !file}
                                    className="w-full py-3 rounded-xl bg-primary-gold text-background font-bold text-xs uppercase tracking-widest disabled:opacity-40 transition-all"
                                >
                                    {bannerUploading ? 'Uploading...' : `Upload Slot ${slot}`}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {view === 'list' && (
                /* Products List */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {loading ? (
                        [1, 2, 3, 4].map(i => <div key={i} className="h-64 bg-card-bg rounded-3xl animate-pulse border border-[#222]"></div>)
                    ) : products.length > 0 ? (
                        products.map(p => (
                            <div key={p._id} className="bg-card-bg rounded-3xl border border-[#222] overflow-hidden group shadow-lg">
                                <div className="aspect-square relative overflow-hidden">
                                    <img src={p.frontMockupUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    <button
                                        onClick={() => startEdit(p)}
                                        className="absolute top-4 left-4 w-10 h-10 bg-primary-gold/80 hover:bg-primary-gold rounded-full flex items-center justify-center text-background backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 shadow-lg"
                                    >
                                        <Pencil size={16} />
                                    </button>
                                    <button
                                        onClick={() => deleteProduct(p._id)}
                                        className="absolute top-4 right-4 w-10 h-10 bg-red-500/80 hover:bg-red-500 rounded-full flex items-center justify-center text-white backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 shadow-lg"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                                <div className="p-5 flex flex-col gap-2">
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-bebas text-xl text-text-light uppercase tracking-wide truncate pr-2">{p.name}</h3>
                                        <span className="text-primary-gold font-bold text-sm">₹{p.price}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <span className="text-[8px] font-bold uppercase tracking-widest border border-white/10 px-2 py-0.5 rounded bg-white/5 text-text-light/40">{p.gender}</span>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-20 text-center bg-card-bg rounded-[40px] border border-dashed border-[#222]">
                            <Package className="mx-auto text-text-light/10 mb-4" size={48} />
                            <p className="text-xl font-bebas text-text-light/30 tracking-widest uppercase">Inventory is empty</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AdminPage;
