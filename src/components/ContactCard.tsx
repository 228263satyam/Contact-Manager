import React from 'react';
import { Edit2, Trash2, User, Mail, Phone } from 'lucide-react';
import { Contact } from '../types/Contact';

interface ContactCardProps {
  contact: Contact;
  onEdit: (contact: Contact) => void;
  onDelete: (id: number) => void;
}

const ContactCard: React.FC<ContactCardProps> = ({ contact, onEdit, onDelete }) => {
  const handleEdit = () => {
    onEdit(contact);
  };

  const handleDelete = () => {
    onDelete(contact.id);
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden">
      {/* Profile Image */}
      <div className="flex justify-center pt-6 pb-4">
        {contact.image ? (
          <img
            src={`http://localhost:5000${contact.image}`}
            alt={contact.name}
            className="w-20 h-20 rounded-full object-cover border-4 border-gray-100"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              target.nextElementSibling?.classList.remove('hidden');
            }}
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center border-4 border-gray-100">
            <User size={32} className="text-gray-400" />
          </div>
        )}
        {contact.image && (
          <div className="w-20 h-20 rounded-full bg-gray-200 hidden items-center justify-center border-4 border-gray-100">
            <User size={32} className="text-gray-400" />
          </div>
        )}
      </div>

      {/* Contact Info */}
      <div className="px-6 pb-4">
        <h3 className="text-lg font-semibold text-gray-800 text-center mb-3 truncate">
          {contact.name}
        </h3>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Mail size={16} className="text-blue-500 flex-shrink-0" />
            <span className="text-gray-600 truncate">{contact.email}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <Phone size={16} className="text-green-500 flex-shrink-0" />
            <span className="text-gray-600">{contact.contactNumber}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-6 pb-6 flex gap-2">
        <button
          onClick={handleEdit}
          className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 py-2 px-3 rounded-md text-sm font-medium flex items-center justify-center gap-1 transition-colors duration-200"
        >
          <Edit2 size={14} />
          Edit
        </button>
        <button
          onClick={handleDelete}
          className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 py-2 px-3 rounded-md text-sm font-medium flex items-center justify-center gap-1 transition-colors duration-200"
        >
          <Trash2 size={14} />
          Delete
        </button>
      </div>

      {/* Creation Date */}
      {contact.createdAt && (
        <div className="px-6 pb-4 border-t border-gray-100 pt-3">
          <p className="text-xs text-gray-500 text-center">
            Added: {new Date(contact.createdAt).toLocaleDateString()}
          </p>
        </div>
      )}
    </div>
  );
};

export default ContactCard;