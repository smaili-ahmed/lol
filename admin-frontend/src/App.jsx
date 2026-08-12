import { useEffect, useState } from "react";
import "./App.css";

function App() {

    const [connections, setConnections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    // =====================================
    // RECUPERER LES CONNEXIONS
    // =====================================

    const loadConnections = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:5000/api/connections"
            );

            if (!response.ok) {
                throw new Error("Erreur serveur");
            }

            const data = await response.json();

            setConnections(data);

        } catch (error) {

            console.error(error);

            setError(
                "Impossible de contacter le serveur."
            );

        } finally {

            setLoading(false);

        }

    };


    // =====================================
    // CHARGER AU DEMARRAGE
    // =====================================

    useEffect(() => {

        loadConnections();

    }, []);


    // =====================================
    // BLOQUER UNE IP
    // =====================================

    const blockIp = async (ip) => {

        const confirmation = window.confirm(
            `Voulez-vous bloquer ${ip} ?`
        );

        if (!confirmation) {
            return;
        }

        try {

            const response = await fetch(
                "http://localhost:5000/api/block",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        ip: ip,

                        reason:
                            "Bloquée depuis le dashboard"

                    })

                }
            );


            const data = await response.json();


            if (!response.ok) {

                alert(
                    data.message ||
                    "Erreur lors du blocage"
                );

                return;

            }


            alert(
                `IP ${ip} bloquée avec succès !`
            );


            // Actualiser le tableau

            await loadConnections();


        } catch (error) {

            console.error(error);

            alert(
                "Impossible de contacter le serveur."
            );

        }

    };


    // =====================================
    // DEBLOQUER UNE IP
    // =====================================

    const unblockIp = async (ip) => {

        const confirmation = window.confirm(
            `Voulez-vous débloquer ${ip} ?`
        );

        if (!confirmation) {
            return;
        }

        try {

            const response = await fetch(
                `http://localhost:5000/api/block/${encodeURIComponent(ip)}`,
                {
                    method: "DELETE"
                }
            );


            const data = await response.json();


            if (!response.ok) {

                alert(
                    data.message ||
                    "Erreur lors du déblocage"
                );

                return;

            }


            alert(
                `IP ${ip} débloquée avec succès !`
            );


            await loadConnections();


        } catch (error) {

            console.error(error);

            alert(
                "Impossible de contacter le serveur."
            );

        }

    };


    // =====================================
    // AFFICHAGE
    // =====================================

    return (

        <div className="dashboard">


            {/* HEADER */}

            <header className="header">

                <div>

                    <h1>
                        University Security
                    </h1>

                    <p>
                        Dashboard Administrateur
                    </p>

                </div>


                <button
                    onClick={loadConnections}
                    className="refresh"
                >
                    🔄 Actualiser
                </button>

            </header>


            {/* CONTENU */}

            <main className="content">


                {/* STATISTIQUES */}

                <div className="stats">


                    <div className="stat-card">

                        <h3>
                            Connexions
                        </h3>

                        <strong>
                            {connections.length}
                        </strong>

                    </div>


                    <div className="stat-card">

                        <h3>
                            Connexions autorisées
                        </h3>

                        <strong>

                            {
                                connections.filter(
                                    connection =>
                                        connection.status ===
                                        "ALLOWED"
                                ).length
                            }

                        </strong>

                    </div>


                    <div className="stat-card">

                        <h3>
                            Connexions bloquées
                        </h3>

                        <strong>

                            {
                                connections.filter(
                                    connection =>
                                        connection.status ===
                                        "BLOCKED"
                                ).length
                            }

                        </strong>

                    </div>


                </div>


                {/* TABLEAU */}

                <div className="table-card">

                    <h2>
                        Historique des connexions
                    </h2>


                    {/* LOADING */}

                    {loading && (

                        <p>
                            Chargement...
                        </p>

                    )}


                    {/* ERREUR */}

                    {error && (

                        <div className="error">

                            {error}

                            <button
                                onClick={loadConnections}
                                className="retry-button"
                            >
                                Réessayer
                            </button>

                        </div>

                    )}


                    {/* TABLE */}

                    {!loading &&
                        !error && (

                            <table>

                                <thead>

                                    <tr>

                                        <th>
                                            Étudiant
                                        </th>

                                        <th>
                                            Numéro
                                        </th>

                                        <th>
                                            Adresse IP
                                        </th>

                                        <th>
                                            Date
                                        </th>

                                        <th>
                                            Statut
                                        </th>

                                        <th>
                                            Action
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {connections.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan="6"
                                                style={{
                                                    textAlign:
                                                        "center"
                                                }}
                                            >
                                                Aucune connexion
                                                enregistrée.
                                            </td>

                                        </tr>

                                    ) : (

                                        connections.map(
                                            (connection) => (

                                                <tr
                                                    key={
                                                        connection.id
                                                    }
                                                >

                                                    {/* ETUDIANT */}

                                                    <td>

                                                        {
                                                            connection.name ||
                                                            "Inconnu"
                                                        }

                                                    </td>


                                                    {/* NUMERO */}

                                                    <td>

                                                        {
                                                            connection.student_number ||
                                                            "-"
                                                        }

                                                    </td>


                                                    {/* IP */}

                                                    <td>

                                                        <strong>

                                                            {
                                                                connection.ip_address
                                                            }

                                                        </strong>

                                                    </td>


                                                    {/* DATE */}

                                                    <td>

                                                        {
                                                            new Date(
                                                                connection.created_at
                                                            ).toLocaleString()
                                                        }

                                                    </td>


                                                    {/* STATUT */}

                                                    <td>

                                                        <span
                                                            className={
                                                                connection.status ===
                                                                "BLOCKED"

                                                                    ? "status blocked"

                                                                    : "status allowed"
                                                            }
                                                        >

                                                            {
                                                                connection.status
                                                            }

                                                        </span>

                                                    </td>


                                                    {/* ACTION */}

                                                    <td>

                                                        {connection.status !==
                                                            "BLOCKED" ? (

                                                            <button
                                                                className="block-button"

                                                                onClick={() =>
                                                                    blockIp(
                                                                        connection.ip_address
                                                                    )
                                                                }
                                                            >

                                                                🚫 Bloquer

                                                            </button>

                                                        ) : (

                                                            <button
                                                                className="unblock-button"

                                                                onClick={() =>
                                                                    unblockIp(
                                                                        connection.ip_address
                                                                    )
                                                                }
                                                            >

                                                                🔓 Débloquer

                                                            </button>

                                                        )}

                                                    </td>

                                                </tr>

                                            )
                                        )

                                    )}

                                </tbody>

                            </table>

                        )}

                </div>

            </main>

        </div>

    );

}

export default App;