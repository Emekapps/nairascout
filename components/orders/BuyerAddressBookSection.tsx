'use client';

// NS-PRD10-003: Buyer Nigerian Delivery Address Book (up to 5 saved addresses)
import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from '@/components/icons';
import {
  MAX_BUYER_ADDRESSES,
  normalizeNigerianPhone,
  type DeliveryAddressInput,
} from '@/lib/buyer-commerce';
import { NIGERIAN_STATES_SEED } from '@/lib/constants/nigeria-and-categories';
import type {
  BuyerAddressDTO,
  NairaScoutSnapshot,
  NigerianLgaDTO,
  NigerianStateDTO,
} from '@/lib/nairascout-store';

interface BuyerAddressBookSectionProps {
  initialAddresses: BuyerAddressDTO[];
  states?: NigerianStateDTO[];
  lgas?: NigerianLgaDTO[];
  readOnly?: boolean;
  onAddressesChanged?: (
    addresses: BuyerAddressDTO[],
    snapshot?: NairaScoutSnapshot
  ) => void;
}

interface AddressFormState {
  id: string | null;
  label: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  lga: string;
  landmark: string;
  isDefault: boolean;
}

function createEmptyForm(defaultIsDefault: boolean): AddressFormState {
  return {
    id: null,
    label: 'Home',
    recipientName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: 'Lagos',
    lga: '',
    landmark: '',
    isDefault: defaultIsDefault,
  };
}

export default function BuyerAddressBookSection({
  initialAddresses,
  states = [],
  lgas = [],
  readOnly = false,
  onAddressesChanged,
}: BuyerAddressBookSectionProps) {
  const [addresses, setAddresses] = useState<BuyerAddressDTO[]>(initialAddresses);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<AddressFormState>(() =>
    createEmptyForm(initialAddresses.length === 0)
  );
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const statesList = useMemo(
    () => (states && states.length > 0 ? states : NIGERIAN_STATES_SEED),
    [states]
  );

  const lgaOptions = useMemo(() => {
    const selectedStateObj = statesList.find(
      (s) => s.name.toLowerCase() === form.state.toLowerCase()
    );
    if (!selectedStateObj) return [];
    return lgas.filter(
      (l) =>
        l.stateCode === selectedStateObj.code ||
        l.stateName.toLowerCase() === selectedStateObj.name.toLowerCase()
    );
  }, [statesList, lgas, form.state]);

  const openNewForm = () => {
    setForm(createEmptyForm(addresses.length === 0));
    setFormOpen(true);
    setFeedback(null);
  };

  const openEditForm = (addr: BuyerAddressDTO) => {
    setForm({
      id: addr.id,
      label: addr.label,
      recipientName: addr.recipientName,
      phone: addr.phone,
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 ?? '',
      city: addr.city,
      state: addr.state,
      lga: addr.lga,
      landmark: addr.landmark ?? '',
      isDefault: addr.isDefault,
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly) return;
    setFeedback(null);

    const phoneCheck = normalizeNigerianPhone(form.phone);
    if (form.recipientName.trim().length < 2) {
      setFeedback({ type: 'err', text: 'Recipient full name is required.' });
      return;
    }
    if (!phoneCheck.valid) {
      setFeedback({
        type: 'err',
        text: phoneCheck.error || 'Enter a valid Nigerian phone number.',
      });
      return;
    }
    if (
      form.addressLine1.trim().length < 5 ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.lga.trim()
    ) {
      setFeedback({
        type: 'err',
        text: 'Complete street address, city, State, and LGA.',
      });
      return;
    }

    const payload: DeliveryAddressInput & { id?: string } = {
      ...(form.id ? { id: form.id } : {}),
      label: form.label.trim() || 'Home',
      recipientName: form.recipientName.trim(),
      phone: phoneCheck.normalized,
      addressLine1: form.addressLine1.trim(),
      addressLine2: form.addressLine2.trim() || null,
      city: form.city.trim(),
      state: form.state.trim(),
      lga: form.lga.trim(),
      landmark: form.landmark.trim() || null,
      isDefault: form.isDefault,
    };

    setBusyKey('save');
    try {
      const res = await fetch('/api/addresses', {
        method: form.id ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'err',
          text: data.error || 'Could not save delivery address.',
        });
        return;
      }

      const nextList: BuyerAddressDTO[] = Array.isArray(data.addresses)
        ? data.addresses
        : addresses;
      setAddresses(nextList);
      setFormOpen(false);
      setFeedback({
        type: 'ok',
        text: form.id
          ? 'Delivery address updated.'
          : 'Delivery address saved to your address book.',
      });
      onAddressesChanged?.(nextList, data.snapshot);
    } catch {
      setFeedback({ type: 'err', text: 'Network error while saving address.' });
    } finally {
      setBusyKey(null);
    }
  };

  const handleSetDefault = async (addr: BuyerAddressDTO) => {
    if (readOnly || addr.isDefault) return;
    setBusyKey(`default-${addr.id}`);
    setFeedback(null);
    try {
      const res = await fetch('/api/addresses', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          id: addr.id,
          label: addr.label,
          recipientName: addr.recipientName,
          phone: addr.phone,
          addressLine1: addr.addressLine1,
          addressLine2: addr.addressLine2,
          city: addr.city,
          state: addr.state,
          lga: addr.lga,
          landmark: addr.landmark,
          isDefault: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not update default address.' });
        return;
      }
      const nextList: BuyerAddressDTO[] = Array.isArray(data.addresses)
        ? data.addresses
        : addresses;
      setAddresses(nextList);
      setFeedback({ type: 'ok', text: `${addr.label} set as your default delivery address.` });
      onAddressesChanged?.(nextList, data.snapshot);
    } catch {
      setFeedback({ type: 'err', text: 'Network error while setting default address.' });
    } finally {
      setBusyKey(null);
    }
  };

  const handleDelete = async (addrId: string) => {
    if (readOnly) return;
    setBusyKey(`delete-${addrId}`);
    setFeedback(null);
    try {
      const res = await fetch(`/api/addresses?id=${encodeURIComponent(addrId)}`, {
        method: 'DELETE',
        headers: { 'X-Requested-With': 'NairaScout' },
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not delete delivery address.' });
        return;
      }
      const nextList: BuyerAddressDTO[] = Array.isArray(data.addresses)
        ? data.addresses
        : addresses.filter((a) => a.id !== addrId);
      setAddresses(nextList);
      if (form.id === addrId) setFormOpen(false);
      setFeedback({ type: 'ok', text: 'Delivery address removed.' });
      onAddressesChanged?.(nextList, data.snapshot);
    } catch {
      setFeedback({ type: 'err', text: 'Network error while deleting address.' });
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-sans text-lg font-semibold text-foreground flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
            Nigerian Delivery Address Book
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Save up to {MAX_BUYER_ADDRESSES} Nigerian delivery addresses for faster cart and
            checkout confirmation ({addresses.length}/{MAX_BUYER_ADDRESSES} used).
          </p>
        </div>
        {!readOnly && addresses.length < MAX_BUYER_ADDRESSES && !formOpen && (
          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2E5339] text-white dark:bg-[#3A6B49] hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Address
          </button>
        )}
      </div>

      {feedback && (
        <div
          role="status"
          className={`px-3.5 py-2.5 rounded-xl text-xs font-medium border ${
            feedback.type === 'ok'
              ? 'bg-[#F2F6F2] dark:bg-[#1F2E24] border-[#5C7C5D]/40 text-foreground'
              : 'bg-destructive/10 border-destructive/30 text-destructive'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {formOpen && !readOnly && (
        <form
          onSubmit={handleSave}
          className="p-4 rounded-xl border border-border bg-[#F7F5F0] dark:bg-[#222925] space-y-3 text-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-foreground">
              {form.id ? 'Edit Delivery Address' : 'Add New Delivery Address'}
            </p>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-muted-foreground hover:text-foreground font-medium cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                Label (e.g., Home, Office)
              </label>
              <input
                type="text"
                maxLength={32}
                value={form.label}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                placeholder="Home"
                className="w-full px-3 py-2 bg-card border border-input rounded-xl text-foreground"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                Recipient Full Name *
              </label>
              <input
                type="text"
                required
                value={form.recipientName}
                onChange={(e) => setForm((f) => ({ ...f, recipientName: e.target.value }))}
                placeholder="Adaobi Okafor"
                className="w-full px-3 py-2 bg-card border border-input rounded-xl text-foreground"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                Nigerian Phone Number *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="08012345678 or +2348012345678"
                className="w-full px-3 py-2 bg-card border border-input rounded-xl text-foreground"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                City / Town *
              </label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                placeholder="Lekki / Ikeja / Wuse"
                className="w-full px-3 py-2 bg-card border border-input rounded-xl text-foreground"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-muted-foreground mb-1">
              Street Address (Line 1) *
            </label>
            <input
              type="text"
              required
              value={form.addressLine1}
              onChange={(e) => setForm((f) => ({ ...f, addressLine1: e.target.value }))}
              placeholder="House 14, Admiralty Way"
              className="w-full px-3 py-2 bg-card border border-input rounded-xl text-foreground"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-muted-foreground mb-1">
              Apartment / Estate / Suite (Optional)
            </label>
            <input
              type="text"
              value={form.addressLine2}
              onChange={(e) => setForm((f) => ({ ...f, addressLine2: e.target.value }))}
              placeholder="Flat 3B"
              className="w-full px-3 py-2 bg-card border border-input rounded-xl text-foreground"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                State *
              </label>
              <select
                value={form.state}
                onChange={(e) =>
                  setForm((f) => ({ ...f, state: e.target.value, lga: '' }))
                }
                className="w-full px-3.5 py-2 bg-card border border-input rounded-xl text-foreground"
              >
                {statesList.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                LGA *
              </label>
              {lgaOptions.length > 0 ? (
                <select
                  required
                  value={form.lga}
                  onChange={(e) => setForm((f) => ({ ...f, lga: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-card border border-input rounded-xl text-foreground"
                >
                  <option value="">Select LGA...</option>
                  {lgaOptions.map((l) => (
                    <option key={l.id} value={l.lgaName}>
                      {l.lgaName}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={form.lga}
                  onChange={(e) => setForm((f) => ({ ...f, lga: e.target.value }))}
                  placeholder="Local Government Area"
                  className="w-full px-3 py-2 bg-card border border-input rounded-xl text-foreground"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-muted-foreground mb-1">
              Nearest Landmark (Optional)
            </label>
            <input
              type="text"
              value={form.landmark}
              onChange={(e) => setForm((f) => ({ ...f, landmark: e.target.value }))}
              placeholder="Opposite Zenith Bank / Roundabout"
              className="w-full px-3 py-2 bg-card border border-input rounded-xl text-foreground"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))}
              className="rounded border-input accent-[#2E5339]"
            />
            Set as default delivery address
          </label>

          <div className="pt-1 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-3.5 py-2 rounded-xl border border-border bg-card text-foreground font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busyKey === 'save'}
              className="px-4 py-2 rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] font-semibold disabled:opacity-60 cursor-pointer"
            >
              {busyKey === 'save' ? 'Saving...' : form.id ? 'Save Changes' : 'Save Address'}
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="p-5 rounded-xl border border-dashed border-border text-center text-xs text-muted-foreground space-y-2">
          <p>No saved delivery addresses yet.</p>
          {!readOnly && !formOpen && (
            <button
              type="button"
              onClick={openNewForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Your First Nigerian Address
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`p-4 rounded-xl border space-y-2 text-xs ${
                addr.isDefault
                  ? 'border-[#5C7C5D] bg-[#F2F6F2]/70 dark:border-[#6E9470] dark:bg-[#1F2E24]/70'
                  : 'border-border bg-background'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-foreground">{addr.label}</span>
                  {addr.isDefault && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#2E5339] text-white dark:bg-[#3A6B49]">
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      Default
                    </span>
                  )}
                </div>
                {!readOnly && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditForm(addr)}
                      aria-label={`Edit ${addr.label}`}
                      className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={busyKey === `delete-${addr.id}`}
                      onClick={() => handleDelete(addr.id)}
                      aria-label={`Delete ${addr.label}`}
                      className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-0.5 text-muted-foreground">
                <p className="font-semibold text-foreground">
                  {addr.recipientName} · {addr.phone}
                </p>
                <p>
                  {addr.addressLine1}
                  {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                </p>
                <p>
                  {addr.city}, {addr.lga} LGA, {addr.state}
                </p>
                {addr.landmark && (
                  <p className="text-[11px]">Landmark: {addr.landmark}</p>
                )}
              </div>

              {!readOnly && !addr.isDefault && (
                <div className="pt-1">
                  <button
                    type="button"
                    disabled={busyKey === `default-${addr.id}`}
                    onClick={() => handleSetDefault(addr)}
                    className="text-[11px] font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {busyKey === `default-${addr.id}` ? 'Updating...' : 'Set as Default'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
