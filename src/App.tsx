import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, User, Mail, Phone, Upload } from 'lucide-react';
import ContactForm from './components/ContactForm';
import ContactCard from './components/ContactCard';
import { Contact } from './types/Contact';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/contacts`);
      if (!response.ok) throw new Error('Failed to fetch contacts');
      const data = await response.json();
      setContacts(data);
    } catch (err) {
      setError('Failed to load contacts. Please make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContact = async (formData: FormData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.errors?.join(', ') || 'Failed to create contact');
      }
      
      const newContact = await response.json();
      setContacts([...contacts, newContact]);
      setShowForm(false);
      setError(null);
    } catch (err) {
      throw err;
    }
  };

  const handleUpdateContact = async (id: number, formData: FormData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
        method: 'PUT',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.errors?.join(', ') || 'Failed to update contact');
      }
      
      const updatedContact = await response.json();
      setContacts(contacts.map(c => c.id === id ? updatedContact : c));
      setEditingContact(null);
      setError(null);
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteContact = async (id: number) => {
  if (!window.confirm('Are you sure you want to delete this contact?')) return;

  try {
    const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) throw new Error('Failed to delete contact');

    setContacts(contacts.filter(c => c.id !== id));
  } catch (err) {
    setError('Failed to delete contact');
  }
};


  const handleEditContact = (contact: Contact) => {
    setEditingContact(contact);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingContact(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading contacts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Contact Manager</h1>
          <p className="text-gray-600">Manage your contacts with ease</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Add Contact Button */}
        <div className="flex justify-center mb-8">
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-colors duration-200"
          >
            <Plus size={20} />
            Add New Contact
          </button>
        </div>

        {/* Contact Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4">
                {editingContact ? 'Edit Contact' : 'Add New Contact'}
              </h2>
              <ContactForm
                contact={editingContact}
                onSubmit={async (formData, id) => {
                  if (id) {
                    await handleUpdateContact(id, formData);
                  } else {
                    await handleCreateContact(formData);
                  }
                }}
                onCancel={handleCloseForm}
              />

            </div>
          </div>
        )}

        {/* Contacts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {contacts.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <User size={64} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500 text-lg">No contacts found</p>
              <p className="text-gray-400">Click "Add New Contact" to get started</p>
            </div>
          ) : (
            contacts.map(contact => (
              <ContactCard
                key={contact.id}
                contact={contact}
                onEdit={handleEditContact}
                onDelete={handleDeleteContact}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;