"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FolderTree,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowLeft,
  Layers,
  Sparkles,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([
    { id: "1", name: "Healthcare", slug: "healthcare", sortOrder: 1, isVisible: true, count: 14, description: "Pharma, biotech, and medical devices" },
    { id: "2", name: "Technology", slug: "technology", sortOrder: 2, isVisible: true, count: 28, description: "Software, chips, and AI compute" },
    { id: "3", name: "Gold", slug: "gold", sortOrder: 3, isVisible: true, count: 8, description: "Gold bullion and mining equities" },
    { id: "4", name: "Bitcoin", slug: "bitcoin", sortOrder: 4, isVisible: true, count: 6, description: "BTC pairs and digital asset miners" },
    { id: "5", name: "Banking & Finance", slug: "banking", sortOrder: 5, isVisible: true, count: 19, description: "Banks, credit lenders, and payments" },
    { id: "6", name: "Energy", slug: "energy", sortOrder: 6, isVisible: true, count: 12, description: "Oil, gas, and renewable power" },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  const handleToggleVisibility = (id: string) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isVisible: !c.isVisible } : c))
    );
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const slug = newCatName.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    setCategories((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        name: newCatName,
        slug,
        sortOrder: prev.length + 1,
        isVisible: true,
        count: 0,
        description: newCatDesc || "Custom administrator defined category",
      },
    ]);

    setNewCatName("");
    setNewCatDesc("");
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link href="/admin" className="text-xs text-[#a7adb4] hover:text-[#e9b957] flex items-center gap-1.5 mb-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Overview
            </Link>
            <h1 className="text-2xl font-black text-[#f5f5f5]">Dynamic Category Management</h1>
            <p className="text-xs text-[#a7adb4]">
              Create, order, and manage dynamic research categories. Changes reflect immediately across user discovery.
            </p>
          </div>

          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-[#e9b957] text-[#151719] hover:bg-[#d4a543] font-bold text-xs gap-1.5"
          >
            <Plus className="w-4 h-4" /> Create Category
          </Button>
        </div>

        {/* Categories Table */}
        <div className="rounded-xl border border-[#34383d] bg-[#1c1f22] overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#34383d] bg-[#222529] text-[#a7adb4]">
                  <th className="p-3.5 font-semibold">Order</th>
                  <th className="p-3.5 font-semibold">Category Name</th>
                  <th className="p-3.5 font-semibold">Slug Identifier</th>
                  <th className="p-3.5 font-semibold">Description</th>
                  <th className="p-3.5 font-semibold text-center">Instruments</th>
                  <th className="p-3.5 font-semibold text-center">Visibility</th>
                  <th className="p-3.5 font-semibold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#34383d]/60 text-sm">
                {categories.map((c) => (
                  <tr key={c.id} className="hover:bg-[#222529]/60 transition-colors">
                    <td className="p-3.5 font-bold text-[#e9b957]">#{c.sortOrder}</td>
                    <td className="p-3.5 font-bold text-[#f5f5f5] flex items-center gap-2">
                      <FolderTree className="w-4 h-4 text-[#e9b957]" />
                      <span>{c.name}</span>
                    </td>
                    <td className="p-3.5 text-xs text-[#a7adb4] font-mono">{c.slug}</td>
                    <td className="p-3.5 text-xs text-[#a7adb4] max-w-xs truncate">{c.description}</td>
                    <td className="p-3.5 text-center font-bold text-[#f5f5f5]">{c.count}</td>
                    <td className="p-3.5 text-center">
                      <Badge
                        variant={c.isVisible ? "bullish" : "neutral"}
                        className="text-[10px]"
                      >
                        {c.isVisible ? "Visible" : "Hidden"}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleVisibility(c.id)}
                          className="text-xs h-7 px-2 text-[#a7adb4] hover:text-[#f5f5f5]"
                        >
                          {c.isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Create Category */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-2xl bg-[#1c1f22] border border-[#34383d] p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-[#34383d] pb-3">
                <h3 className="text-base font-bold text-[#f5f5f5] flex items-center gap-2">
                  <FolderTree className="w-4 h-4 text-[#e9b957]" />
                  Create Dynamic Research Category
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-xs text-[#a7adb4] hover:text-[#f5f5f5]">
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateCategory} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#a7adb4] mb-1 font-semibold">Category Name</label>
                  <Input
                    placeholder="e.g. Artificial Intelligence, Commodities, ETFs"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="bg-[#151719] border-[#34383d]"
                  />
                </div>

                <div>
                  <label className="block text-[#a7adb4] mb-1 font-semibold">Description</label>
                  <Input
                    placeholder="Brief description of instruments in this category..."
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    className="bg-[#151719] border-[#34383d]"
                  />
                </div>

                <div className="p-3 rounded-lg bg-[#222529] border border-[#34383d] text-[11px] text-[#a7adb4]">
                  * Categories are database records separate from asset types (EQUITY, CRYPTO, COMMODITY). One instrument can belong to multiple categories.
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-[#34383d]">
                  <Button variant="ghost" size="sm" type="button" onClick={() => setIsModalOpen(false)} className="text-xs">
                    Cancel
                  </Button>
                  <Button size="sm" type="submit" className="bg-[#e9b957] text-[#151719] font-bold text-xs">
                    Save Category
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
  );
}
