import React, { useState } from 'react';
import { Contact } from '../types';
import { UserPlus, Search, Phone, Trash2, Mail, Building, FileText, User } from 'lucide-react';

interface ContactsProps {
  contacts: Contact[];
  onAddContact: (contact: Omit<Contact, 'id'>) => void;
  onDeleteContact: (id: string) => void;
  onDial: (number: string) => void;
}

export default function Contacts({ contacts, onAddContact, onDeleteContact, onDial }: ContactsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContact, setNewContact] = useState<Omit<Contact, 'id'>>({
    name: '',
    phoneNumber: '',
    email: '',
    company: '',
    notes: '',
  });

  const filteredContacts = contacts.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phoneNumber.includes(searchTerm) ||
    (c.company && c.company.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContact.name || !newContact.phoneNumber) return;
    onAddContact(newContact);
    setNewContact({ name: '', phoneNumber: '', email: '', company: '', notes: '' });
    setShowAddForm(false);
  };

  return (
    <div id="contacts-panel" className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans p-4 space-y-3">
      
      {/* Top Action Header */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className={`px-3 py-2 text-xs font-semibold rounded-lg transition flex items-center space-x-1 space-x-reverse cursor-pointer ${
            showAddForm 
              ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' 
              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>{showAddForm ? 'انصراف' : 'مخاطب جدید'}</span>
        </button>
        <div className="relative flex-1">
          <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="جستجوی مخاطب..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-right text-xs pl-3 pr-9 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Add Contact Form (Conditional slide/fade) */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-3 rounded-xl shadow-md space-y-2.5 text-right">
          <h3 className="text-xs font-semibold text-slate-500">افزودن مخاطب جدید</h3>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-slate-400 mb-0.5">تلفن / داخلی</label>
              <input
                type="text"
                required
                placeholder="0912..."
                value={newContact.phoneNumber}
                onChange={(e) => setNewContact({ ...newContact, phoneNumber: e.target.value.replace(/[^0-9]/g, '') })}
                className="w-full text-left font-mono text-xs px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-0.5">نام و نام خانوادگی</label>
              <input
                type="text"
                required
                placeholder="علی رضایی"
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                className="w-full text-right text-xs px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-slate-400 mb-0.5">ایمیل (اختیاری)</label>
              <input
                type="email"
                placeholder="name@email.com"
                value={newContact.email}
                onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                className="w-full text-left font-mono text-xs px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-0.5">نام شرکت / سازمان</label>
              <input
                type="text"
                placeholder="مدیر فناوری"
                value={newContact.company}
                onChange={(e) => setNewContact({ ...newContact, company: e.target.value })}
                className="w-full text-right text-xs px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 mb-0.5">توضیحات کوتاه</label>
            <input
              type="text"
              placeholder="یادداشت‌های بیشتر..."
              value={newContact.notes}
              onChange={(e) => setNewContact({ ...newContact, notes: e.target.value })}
              className="w-full text-right text-xs px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition shadow cursor-pointer"
          >
            ذخیره مخاطب
          </button>
        </form>
      )}

      {/* Contacts List container */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {filteredContacts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs py-8">
            <User className="w-8 h-8 text-slate-300 dark:text-slate-700 mb-2" />
            <span>هیچ مخاطبی یافت نشد</span>
          </div>
        ) : (
          filteredContacts.map((contact) => (
            <div
              key={contact.id}
              className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-3 rounded-xl hover:border-indigo-400 dark:hover:border-indigo-600 transition shadow-sm flex items-center justify-between group"
            >
              {/* Left Column actions: Call button & Delete */}
              <div className="flex items-center space-x-1">
                <button
                  type="button"
                  onClick={() => onDeleteContact(contact.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition opacity-0 group-hover:opacity-100 cursor-pointer"
                  title="حذف مخاطب"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDial(contact.phoneNumber)}
                  className="p-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-lg transition active:scale-95 flex items-center space-x-1 cursor-pointer"
                  title="برقراری تماس مستقیم"
                >
                  <Phone className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Right Column details */}
              <div className="text-right">
                <h4 className="font-semibold text-slate-800 dark:text-slate-100 text-sm select-all">
                  {contact.name}
                </h4>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400 block tracking-wide select-all" dir="ltr">
                  {contact.phoneNumber}
                </p>

                {/* Subtitle fields (company, email, notes) */}
                {(contact.company || contact.email || contact.notes) && (
                  <div className="mt-1 flex flex-wrap items-center justify-end gap-x-2 gap-y-1 text-[10px] text-slate-400 dark:text-slate-500">
                    {contact.notes && (
                      <span className="flex items-center space-x-0.5 space-x-reverse bg-slate-100 dark:bg-slate-800 px-1 rounded">
                        <FileText className="w-2.5 h-2.5" />
                        <span>{contact.notes}</span>
                      </span>
                    )}
                    {contact.email && (
                      <span className="flex items-center space-x-0.5 space-x-reverse">
                        <Mail className="w-2.5 h-2.5" />
                        <span dir="ltr">{contact.email}</span>
                      </span>
                    )}
                    {contact.company && (
                      <span className="flex items-center space-x-0.5 space-x-reverse font-medium text-slate-500 dark:text-slate-400">
                        <Building className="w-2.5 h-2.5" />
                        <span>{contact.company}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
