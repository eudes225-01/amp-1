import React from "react";
import { X } from "lucide-react";

// Politiques d'utilisation. C'est ici (et non dans l'interface de calcul) que
// figurent les mentions sur la source des prix et les limites du service.
export default function Politiques({ onClose }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-900/60 px-4 backdrop-blur-sm">
      <div className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl">
        {onClose && (
          <button
            onClick={onClose}
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
          >
            <X size={18} />
          </button>
        )}

        <h2 className="mb-1 text-2xl font-extrabold text-stone-800">Politiques d'utilisation</h2>
        <p className="mb-6 text-sm text-stone-400">Avant-Métré BTP — Dernière mise à jour : 2026</p>

        <div className="space-y-5 text-sm leading-relaxed text-stone-600">
          <section>
            <h3 className="mb-1 font-bold text-stone-800">1. Nature du service</h3>
            <p>
              Avant-Métré BTP fournit une <strong>estimation indicative</strong> du coût d'une
              construction (avant-métré). Les résultats ne constituent ni un devis contractuel,
              ni une étude technique. Il est vivement conseillé de consulter une entreprise
              qualifiée et de réaliser une étude de sol avant tout engagement.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-bold text-stone-800">2. Source et base des calculs</h3>
            <p>
              Les prix unitaires des matériaux et ouvrages s'appuient sur le <strong>Répertoire
              des Prix de Référence à l'usage de l'Administration Publique de la République du
              Bénin, 16ᵉ édition (2023)</strong>, complétés par des estimations de marché. Les
              quantités sont obtenues par un métré dérivé des informations fournies (surface,
              longueurs de développement des murs lues sur le plan, hauteur sous plafond,
              nombre de niveaux). Les ratios et hypothèses de calcul (largeur de semelle, section
              des poteaux, déduction des ouvertures, etc.) sont des valeurs usuelles et peuvent
              différer de la réalité d'un chantier. L'utilisateur reste responsable de la
              vérification et de l'ajustement des quantités.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-bold text-stone-800">3. Analyse automatique des plans</h3>
            <p>
              L'analyse d'un plan (image ou PDF) par intelligence artificielle est une aide à la
              saisie. Elle peut comporter des erreurs d'interprétation. Toutes les valeurs
              proposées doivent être contrôlées et corrigées par l'utilisateur, qui peut aussi
              ajouter des postes non détectés.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-bold text-stone-800">4. Compte et données personnelles</h3>
            <p>
              La création d'un compte nécessite une adresse email et un mot de passe. À des fins
              de suivi du service, une notification contenant le nom et l'email communiqués lors
              de l'inscription peut être envoyée à l'administrateur. Aucune donnée bancaire n'est
              stockée par l'application : les paiements sont traités par le prestataire FedaPay.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-bold text-stone-800">5. Fonctionnalités payantes</h3>
            <p>
              L'accès gratuit donne le coût total estimé et le détail des postes (DQE). Le détail
              des prix unitaires, le bordereau des prix unitaires (BPU), les sous-détails de prix
              et l'export PDF complet sont des fonctionnalités payantes. Le paiement débloque ces
              fonctionnalités sur l'appareil utilisé.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-bold text-stone-800">6. Limitation de responsabilité</h3>
            <p>
              L'éditeur ne saurait être tenu responsable des écarts entre l'estimation fournie et
              les coûts réels, ni des décisions prises sur la base de cette estimation. Le service
              est fourni « en l'état », sans garantie d'exactitude.
            </p>
          </section>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="mt-7 w-full rounded-xl bg-gradient-to-r from-[#C2410C] to-[#EA580C] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:from-[#9A3412] hover:to-[#C2410C]"
          >
            J'ai compris
          </button>
        )}
      </div>
    </div>
  );
}
