'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowRight, Plus, X, Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import RichTextEditor from '@/components/RichTextEditor';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: '',
    subcategory: '',
    price: '',
    discount: '',
    stock: '',
    description: '',
    brand: '',
    images: '',
    specifications: [] as Array<{ key: string; value: string }>,
    hasVariants: false,
    variants: [] as Array<{ name: string; price: string; stock: string; sku: string; isDefault: boolean }>,
    isFlashSale: false,
    flashSaleExpiry: '',
    seo: {
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
      ogTitle: '',
      ogDescription: '',
      ogImage: '',
      canonicalUrl: '',
    },
    formConfig: {
      enabled: false,
      title: '',
      description: '',
      fields: [] as Array<{
        type: string;
        label: string;
        name: string;
        placeholder: string;
        required: boolean;
        options: string;
        order: number;
      }>,
    },
  });

  useEffect(() => {
    fetchCategories();
    fetchProduct();
  }, [productId]);

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setCategories(data.categories);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProduct = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (data.success && data.product) {
        const product = data.product;
        const specs: Array<{ key: string; value: string }> = [];
        if (product.specifications && typeof product.specifications === 'object') {
          Object.entries(product.specifications).forEach(([key, value]) => {
            specs.push({ key, value: String(value) });
          });
        }

        setFormData({
          title: product.title || '',
          slug: product.slug || '',
          category: product.category?.toString() || '',
          subcategory: product.subcategory || '',
          price: product.price?.toString() || '',
          discount: product.discount?.toString() || '',
          stock: product.stock?.toString() || '',
          description: product.description || '',
          brand: product.brand || '',
          images: Array.isArray(product.images) ? product.images.join(', ') : '',
          specifications: specs,
          hasVariants: product.hasVariants || false,
          variants: (product.variants && Array.isArray(product.variants)) 
            ? product.variants.map((v: any) => ({
                name: v.name || '',
                price: v.price?.toString() || '',
                stock: v.stock?.toString() || '',
                sku: v.sku || '',
                isDefault: v.isDefault || false,
              }))
            : [],
          isFlashSale: product.isFlashSale || false,
          flashSaleExpiry: product.flashSaleExpiry || '',
          seo: product.seo || {
            metaTitle: '',
            metaDescription: '',
            metaKeywords: '',
            ogTitle: '',
            ogDescription: '',
            ogImage: '',
            canonicalUrl: '',
          },
          formConfig: product.formConfig || {
            enabled: false,
            title: '',
            description: '',
            fields: [],
          },
        });
      } else {
        toast.error('محصول یافت نشد');
        router.push('/admin/products');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('خطا در بارگذاری محصول');
      router.push('/admin/products');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const priceValue = !formData.hasVariants && formData.price ? parseFloat(formData.price) : undefined;
      const stockValue = !formData.hasVariants && formData.stock ? parseInt(formData.stock) : undefined;
      const discountValue = formData.discount ? parseFloat(formData.discount) : undefined;

      const productData = {
        title: formData.title,
        slug: formData.slug,
        category: formData.category,
        subcategory: formData.subcategory || undefined,
        price: !isNaN(priceValue as number) ? priceValue : undefined,
        discount: !isNaN(discountValue as number) ? discountValue : undefined,
        stock: !isNaN(stockValue as number) ? stockValue : undefined,
        description: formData.description,
        brand: formData.brand || undefined,
        images: formData.images ? formData.images.split(',').map(img => img.trim()).filter(Boolean) : [],
        specifications: formData.specifications.reduce((acc, spec) => {
          if (spec.key && spec.value) acc[spec.key] = spec.value;
          return acc;
        }, {} as Record<string, string>),
        hasVariants: formData.hasVariants,
        variants: formData.hasVariants ? formData.variants.map(v => {
          const variantPrice = parseFloat(v.price);
          const variantStock = v.stock ? parseInt(v.stock) : undefined;
          return {
            name: v.name,
            price: !isNaN(variantPrice) ? variantPrice : 0,
            stock: !isNaN(variantStock as number) ? variantStock : undefined,
            sku: v.sku || undefined,
            isDefault: v.isDefault || false,
          };
        }).filter(v => v.name && v.price) : undefined,
        isFlashSale: formData.isFlashSale,
        flashSaleExpiry: formData.isFlashSale && formData.flashSaleExpiry ? new Date(formData.flashSaleExpiry).toISOString() : undefined,
        seo: Object.values(formData.seo).some(v => v) ? {
          metaTitle: formData.seo.metaTitle || undefined,
          metaDescription: formData.seo.metaDescription || undefined,
          metaKeywords: formData.seo.metaKeywords ? formData.seo.metaKeywords.split(',').map(k => k.trim()) : undefined,
          ogTitle: formData.seo.ogTitle || undefined,
          ogDescription: formData.seo.ogDescription || undefined,
          ogImage: formData.seo.ogImage || undefined,
          canonicalUrl: formData.seo.canonicalUrl || undefined,
        } : undefined,
        formConfig: formData.formConfig.enabled ? {
          enabled: true,
          title: formData.formConfig.title || undefined,
          description: formData.formConfig.description || undefined,
          fields: formData.formConfig.fields.map(f => ({
            type: f.type,
            label: f.label,
            name: f.name,
            placeholder: f.placeholder || undefined,
            required: f.required,
            options: f.type === 'select' && f.options ? f.options.split(',').map(o => o.trim()) : undefined,
            order: f.order,
          })),
        } : undefined,
      };

      const token = localStorage.getItem('token');
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });

      const data = await res.json();

      if (data.success) {
        toast.success('محصول با موفقیت به‌روزرسانی شد');
        router.push('/admin/products');
      } else {
        toast.error(data.error || 'خطا در به‌روزرسانی محصول');
      }
    } catch (error: any) {
      console.error('Update product error:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setSaving(false);
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\u0600-\u06FFa-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
    
    setFormData(prev => ({
      ...prev,
      title,
      slug: slug || prev.slug,
    }));
  };

  const addSpecification = () => {
    setFormData(prev => ({
      ...prev,
      specifications: [...prev.specifications, { key: '', value: '' }],
    }));
  };

  const removeSpecification = (index: number) => {
    setFormData(prev => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== index),
    }));
  };

  const addVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [...prev.variants, { name: '', price: '', stock: '', sku: '', isDefault: false }],
    }));
  };

  const removeVariant = (index: number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const addFormField = () => {
    setFormData(prev => ({
      ...prev,
      formConfig: {
        ...prev.formConfig,
        fields: [...prev.formConfig.fields, { type: 'text', label: '', name: '', placeholder: '', required: false, options: '', order: prev.formConfig.fields.length }],
      },
    }));
  };

  const removeFormField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      formConfig: {
        ...prev.formConfig,
        fields: prev.formConfig.fields.filter((_, i) => i !== index).map((f, i) => ({ ...f, order: i })),
      },
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container px-3 sm:px-4 py-4 sm:py-8 w-full max-w-full overflow-x-hidden">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowRight className="ml-2 h-4 w-4" />
          بازگشت
        </Button>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">ویرایش محصول</h1>
      </div>

      <form onSubmit={handleSubmit}>
        {/* اطلاعات اصلی */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>اطلاعات اصلی</CardTitle>
            <CardDescription>اطلاعات پایه محصول</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">عنوان محصول *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={handleTitleChange}
                  placeholder="مثال: گوشی موبایل سامسونگ"
                  required
                />
              </div>
              <div>
                <Label htmlFor="slug">Slug (آدرس URL)</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  placeholder="گوشی-موبایل-سامسونگ"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">دسته‌بندی *</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="انتخاب دسته‌بندی" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.filter(cat => cat._id && cat.name).map((cat) => (
                      <SelectItem key={cat._id} value={String(cat._id)}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="subcategory">زیردسته‌بندی</Label>
                <Input
                  id="subcategory"
                  value={formData.subcategory}
                  onChange={(e) => setFormData(prev => ({ ...prev, subcategory: e.target.value }))}
                  placeholder="مثال: پرچم‌دار"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">
                  قیمت (تومان) {!formData.hasVariants && <span className="text-red-500">*</span>}
                </Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="1000000"
                  required={!formData.hasVariants}
                  disabled={formData.hasVariants}
                  className={formData.hasVariants ? 'opacity-50 cursor-not-allowed' : ''}
                />
                {formData.hasVariants && (
                  <p className="text-xs text-muted-foreground mt-1">قیمت از Variant ها تعیین می‌شود</p>
                )}
              </div>
              <div>
                <Label htmlFor="discount">تخفیف (%)</Label>
                <Input
                  id="discount"
                  type="number"
                  value={formData.discount}
                  onChange={(e) => setFormData(prev => ({ ...prev, discount: e.target.value }))}
                  placeholder="10"
                  min="0"
                  max="100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="stock">
                  موجودی {!formData.hasVariants && <span className="text-red-500">*</span>}
                </Label>
                <Input
                  id="stock"
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                  placeholder="50"
                  required={!formData.hasVariants}
                  disabled={formData.hasVariants}
                  className={formData.hasVariants ? 'opacity-50 cursor-not-allowed' : ''}
                  min="0"
                />
                {formData.hasVariants && (
                  <p className="text-xs text-muted-foreground mt-1">موجودی از Variant ها تعیین می‌شود</p>
                )}
              </div>
              <div>
                <Label htmlFor="brand">برند</Label>
                <Input
                  id="brand"
                  value={formData.brand}
                  onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                  placeholder="مثال: سامسونگ"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="images">لینک تصاویر (با کاما جدا کن)</Label>
              <Input
                id="images"
                value={formData.images}
                onChange={(e) => setFormData(prev => ({ ...prev, images: e.target.value }))}
                placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
              />
            </div>

            <div>
              <Label htmlFor="description">توضیحات *</Label>
              <RichTextEditor
                value={formData.description}
                onChange={(value) => setFormData(prev => ({ ...prev, description: value }))}
                placeholder="توضیحات کامل محصول..."
                className="mt-2"
              />
            </div>
          </CardContent>
        </Card>

        {/* مشخصات فنی */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>مشخصات فنی</CardTitle>
                <CardDescription>مشخصات و ویژگی‌های محصول</CardDescription>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addSpecification}>
                <Plus className="ml-2 h-4 w-4" />
                افزودن
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {formData.specifications.map((spec, index) => (
              <div key={index} className="flex gap-3 items-start">
                <Input
                  placeholder="مثال: وزن"
                  value={spec.key}
                  onChange={(e) => {
                    const newSpecs = [...formData.specifications];
                    newSpecs[index].key = e.target.value;
                    setFormData(prev => ({ ...prev, specifications: newSpecs }));
                  }}
                />
                <Input
                  placeholder="مثال: 190 گرم"
                  value={spec.value}
                  onChange={(e) => {
                    const newSpecs = [...formData.specifications];
                    newSpecs[index].value = e.target.value;
                    setFormData(prev => ({ ...prev, specifications: newSpecs }));
                  }}
                />
                <Button type="button" variant="destructive" size="sm" onClick={() => removeSpecification(index)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {formData.specifications.length === 0 && (
              <p className="text-center text-muted-foreground py-4">هیچ مشخصه‌ای اضافه نشده است</p>
            )}
          </CardContent>
        </Card>

        {/* Variants */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>متغیرهای محصول</CardTitle>
                <CardDescription>تعریف انواع مختلف محصول (مثل 1 ماهه، 2 ماهه)</CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="hasVariants"
                    checked={formData.hasVariants}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, hasVariants: checked as boolean }))}
                  />
                  <Label htmlFor="hasVariants" className="cursor-pointer">
                    فعال
                  </Label>
                </div>
                {formData.hasVariants && (
                  <Button type="button" variant="outline" size="sm" onClick={addVariant}>
                    <Plus className="ml-2 h-4 w-4" />
                    افزودن
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          {formData.hasVariants && (
            <CardContent className="space-y-3">
              {formData.variants.map((variant, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-3">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Input
                      placeholder="نام (مثل: یک ماهه)"
                      value={variant.name}
                      onChange={(e) => {
                        const newVariants = [...formData.variants];
                        newVariants[index].name = e.target.value;
                        setFormData(prev => ({ ...prev, variants: newVariants }));
                      }}
                    />
                    <Input
                      type="number"
                      placeholder="قیمت (تومان)"
                      value={variant.price}
                      onChange={(e) => {
                        const newVariants = [...formData.variants];
                        newVariants[index].price = e.target.value;
                        setFormData(prev => ({ ...prev, variants: newVariants }));
                      }}
                    />
                    <Input
                      type="number"
                      placeholder="موجودی"
                      value={variant.stock}
                      onChange={(e) => {
                        const newVariants = [...formData.variants];
                        newVariants[index].stock = e.target.value;
                        setFormData(prev => ({ ...prev, variants: newVariants }));
                      }}
                    />
                    <Input
                      placeholder="SKU"
                      value={variant.sku}
                      onChange={(e) => {
                        const newVariants = [...formData.variants];
                        newVariants[index].sku = e.target.value;
                        setFormData(prev => ({ ...prev, variants: newVariants }));
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`default-${index}`}
                        checked={variant.isDefault}
                        onCheckedChange={(checked) => {
                          const newVariants = formData.variants.map((v, i) => ({
                            ...v,
                            isDefault: i === index ? (checked as boolean) : false,
                          }));
                          setFormData(prev => ({ ...prev, variants: newVariants }));
                        }}
                      />
                      <Label htmlFor={`default-${index}`} className="cursor-pointer">
                        پیش‌فرض
                      </Label>
                    </div>
                    <Button type="button" variant="destructive" size="sm" onClick={() => removeVariant(index)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {formData.variants.length === 0 && (
                <p className="text-center text-muted-foreground py-4">هیچ متغیری اضافه نشده است</p>
              )}
            </CardContent>
          )}
        </Card>

        {/* SEO */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>تنظیمات SEO</CardTitle>
            <CardDescription>بهینه‌سازی برای موتورهای جستجو</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="metaTitle">Meta Title</Label>
                <Input
                  id="metaTitle"
                  value={formData.seo.metaTitle}
                  onChange={(e) => setFormData(prev => ({ ...prev, seo: { ...prev.seo, metaTitle: e.target.value } }))}
                  placeholder="عنوان برای SEO"
                />
              </div>
              <div>
                <Label htmlFor="metaKeywords">Meta Keywords</Label>
                <Input
                  id="metaKeywords"
                  value={formData.seo.metaKeywords}
                  onChange={(e) => setFormData(prev => ({ ...prev, seo: { ...prev.seo, metaKeywords: e.target.value } }))}
                  placeholder="کلمه‌کلیدی, کلیدی, دیگر"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="metaDescription">Meta Description</Label>
              <Textarea
                id="metaDescription"
                value={formData.seo.metaDescription}
                onChange={(e) => setFormData(prev => ({ ...prev, seo: { ...prev.seo, metaDescription: e.target.value } }))}
                placeholder="توضیحات کوتاه برای SEO"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ogTitle">OG Title</Label>
                <Input
                  id="ogTitle"
                  value={formData.seo.ogTitle}
                  onChange={(e) => setFormData(prev => ({ ...prev, seo: { ...prev.seo, ogTitle: e.target.value } }))}
                  placeholder="عنوان برای اشتراک‌گذاری"
                />
              </div>
              <div>
                <Label htmlFor="ogImage">OG Image URL</Label>
                <Input
                  id="ogImage"
                  value={formData.seo.ogImage}
                  onChange={(e) => setFormData(prev => ({ ...prev, seo: { ...prev.seo, ogImage: e.target.value } }))}
                  placeholder="https://example.com/og-image.jpg"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="ogDescription">OG Description</Label>
              <Textarea
                id="ogDescription"
                value={formData.seo.ogDescription}
                onChange={(e) => setFormData(prev => ({ ...prev, seo: { ...prev.seo, ogDescription: e.target.value } }))}
                placeholder="توضیحات برای اشتراک‌گذاری"
                rows={2}
              />
            </div>
            <div>
              <Label htmlFor="canonicalUrl">Canonical URL</Label>
              <Input
                id="canonicalUrl"
                value={formData.seo.canonicalUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, seo: { ...prev.seo, canonicalUrl: e.target.value } }))}
                placeholder="https://example.com/product"
              />
            </div>
          </CardContent>
        </Card>

        {/* Form Builder */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>فرم سفارشی</CardTitle>
                <CardDescription>تعریف فرم برای دریافت اطلاعات اضافی از مشتری</CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="formEnabled"
                  checked={formData.formConfig.enabled}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, formConfig: { ...prev.formConfig, enabled: checked as boolean } }))}
                />
                <Label htmlFor="formEnabled" className="cursor-pointer">
                  فعال
                </Label>
              </div>
            </div>
          </CardHeader>
          {formData.formConfig.enabled && (
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="formTitle">عنوان فرم</Label>
                  <Input
                    id="formTitle"
                    value={formData.formConfig.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, formConfig: { ...prev.formConfig, title: e.target.value } }))}
                    placeholder="مثال: ورود اطلاعات حساب"
                  />
                </div>
                <Button type="button" variant="outline" size="sm" className="self-end" onClick={addFormField}>
                  <Plus className="ml-2 h-4 w-4" />
                  افزودن فیلد
                </Button>
              </div>
              <div>
                <Label htmlFor="formDescription">توضیحات فرم</Label>
                <Textarea
                  id="formDescription"
                  value={formData.formConfig.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, formConfig: { ...prev.formConfig, description: e.target.value } }))}
                  placeholder="توضیح مختصر درباره اطلاعات مورد نیاز"
                  rows={2}
                />
              </div>
              
              <div className="space-y-3">
                {formData.formConfig.fields.map((field, index) => (
                  <div key={index} className="p-4 border rounded-lg space-y-3">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div>
                        <Label>نوع فیلد</Label>
                        <Select
                          value={field.type}
                          onValueChange={(value) => {
                            const newFields = [...formData.formConfig.fields];
                            newFields[index].type = value;
                            setFormData(prev => ({ ...prev, formConfig: { ...prev.formConfig, fields: newFields } }));
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="text">متن</SelectItem>
                            <SelectItem value="textarea">متن چند خطی</SelectItem>
                            <SelectItem value="email">ایمیل</SelectItem>
                            <SelectItem value="password">رمز عبور</SelectItem>
                            <SelectItem value="number">عدد</SelectItem>
                            <SelectItem value="select">انتخابی</SelectItem>
                            <SelectItem value="checkbox">چک‌باکس</SelectItem>
                            <SelectItem value="file">فایل</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Input
                        placeholder="Label"
                        value={field.label}
                        onChange={(e) => {
                          const newFields = [...formData.formConfig.fields];
                          newFields[index].label = e.target.value;
                          setFormData(prev => ({ ...prev, formConfig: { ...prev.formConfig, fields: newFields } }));
                        }}
                      />
                      <Input
                        placeholder="Name (انگلیسی)"
                        value={field.name}
                        onChange={(e) => {
                          const newFields = [...formData.formConfig.fields];
                          newFields[index].name = e.target.value;
                          setFormData(prev => ({ ...prev, formConfig: { ...prev.formConfig, fields: newFields } }));
                        }}
                      />
                      <Button type="button" variant="destructive" size="sm" onClick={() => removeFormField(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Input
                        placeholder="Placeholder"
                        value={field.placeholder}
                        onChange={(e) => {
                          const newFields = [...formData.formConfig.fields];
                          newFields[index].placeholder = e.target.value;
                          setFormData(prev => ({ ...prev, formConfig: { ...prev.formConfig, fields: newFields } }));
                        }}
                      />
                      {field.type === 'select' && (
                        <Input
                          placeholder="گزینه‌ها (با کاما جدا کن)"
                          value={field.options}
                          onChange={(e) => {
                            const newFields = [...formData.formConfig.fields];
                            newFields[index].options = e.target.value;
                            setFormData(prev => ({ ...prev, formConfig: { ...prev.formConfig, fields: newFields } }));
                          }}
                        />
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`required-${index}`}
                        checked={field.required}
                        onCheckedChange={(checked) => {
                          const newFields = [...formData.formConfig.fields];
                          newFields[index].required = checked as boolean;
                          setFormData(prev => ({ ...prev, formConfig: { ...prev.formConfig, fields: newFields } }));
                        }}
                      />
                      <Label htmlFor={`required-${index}`} className="cursor-pointer">
                        الزامی
                      </Label>
                    </div>
                  </div>
                ))}
                {formData.formConfig.fields.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">هیچ فیلدی اضافه نشده است</p>
                )}
              </div>
            </CardContent>
          )}
        </Card>

        {/* Flash Sale */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>فروش ویژه</CardTitle>
            <CardDescription>تنظیمات فروش ویژه و محدودیت زمانی</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isFlashSale"
                checked={formData.isFlashSale}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isFlashSale: checked as boolean }))}
              />
              <Label htmlFor="isFlashSale" className="cursor-pointer">
                فروش ویژه فعال
              </Label>
            </div>
            {formData.isFlashSale && (
              <div>
                <Label htmlFor="flashSaleExpiry">تاریخ پایان فروش ویژه</Label>
                <Input
                  id="flashSaleExpiry"
                  type="datetime-local"
                  value={formData.flashSaleExpiry}
                  onChange={(e) => setFormData(prev => ({ ...prev, flashSaleExpiry: e.target.value }))}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* دکمه‌ها */}
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={saving}>
            انصراف
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                در حال به‌روزرسانی...
              </>
            ) : (
              <>
                <Save className="ml-2 h-4 w-4" />
                ذخیره تغییرات
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
