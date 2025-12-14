//Funciones
cont = document.getElementById("peliculas");
let contPags = 1;
let buscarTitulo = "";
let elegirAno = "";
let peticionActiva = false;
let tiempo = false;
let tipoFinal = "";
let contValoraciones= 0;

//Inicializo local storage
const storage = "favoritosAñadidos";


function maquetarPelis(lista)
{
    if(!lista || lista.length === 0)
    {
        console.log("");
    }
    else{
        for(const pelicula of lista)
        {
        const div = document.createElement("div");
        div.addEventListener("click", ()=>lanzaDetalles(pelicula.imdbID));
        
        const imagen = document.createElement("img");
        imagen.onerror = (e) => e.target.src = "./img/error.jpg";
        imagen.src = pelicula.Poster;
        
        const texto = document.createElement("p");
        texto.innerHTML = pelicula.Title + "(" + pelicula.Year + ")";

        div.appendChild(imagen);
        div.appendChild(texto);
        cont.appendChild(div);
        }  
    }  
}

function lanzaDetalles(id)
{
    fetch("https://www.omdbapi.com/?i=" + id + "&apikey=ea2bc7f8")
    .then(response=> response.json())
    .then(data =>{
    const poster = document.getElementById("detalle-poster");
    poster.onerror = () => poster.src = "./img/error.jpg"; 
    poster.src = data.Poster;

    document.getElementById("detalle-titulo").textContent = data.Title;
    document.getElementById("detalle-year").textContent = data.Year;
    document.getElementById("detalle-runtime").textContent = data.Runtime;
    document.getElementById("detalle-genre").textContent = data.Genre;
    document.getElementById("detalle-director").textContent = data.Director;
    const contenedor = document.getElementById("detalle-ratings");

    btnFavs(data);
    contenedor.innerHTML = "";
    contValoraciones = 0;

    if(data.Ratings && data.Ratings.length > 0  && contValoraciones < 4)
    {   
        for(const valora of data.Ratings)
        {
            const li = document.createElement("li");
            li.textContent = valora.Source + valora.Value;
            contenedor.appendChild(li);
            contValoraciones++;
        }
    }
    
    document.getElementById("detalle-actores").textContent = data.Actors;
    document.getElementById("detalle-plot").textContent = data.Plot;

    document.getElementById("detalle-overlay").classList.remove("oculto");
    })
}

function lanzarPeticion(url)
{
    if(!peticionActiva)
    {
        peticionActiva = true;

        fetch(url).then(response=>response.json()).then(data => {
            if(data.Search && data.Search.length > 0)
            {
                maquetarPelis(data.Search)
                contPags++;
            }else{
                console.log("Error en la peticion")
            }
            
            peticionActiva = false;
        })
    }
}

function verTipo()
{   
    tipo = document.getElementsByName("tipo");

    for(let i = 0; i < tipo.length; i++)
    {
        if(tipo[i].checked)
        {
            tipoFinal = tipo[i].value;
        }
    }

    let url = "https://www.omdbapi.com/?s=" + buscarTitulo + "&apikey=ea2bc7f8&page=" + contPags + "&y=" + elegirAno;

    if(tipoFinal != "") url += "&type=" + tipoFinal;

    lanzarPeticion(url);
}

function buscarPeli()
{
    buscarTitulo = document.getElementById("input-titulo").value.trim().replaceAll(" ", "+");
    elegirAno = document.getElementById("input-ano").value.trim();
        
    if(buscarTitulo.length >= 3)
    {
        cont.innerHTML = "";
        contPags = 1;

        verTipo();
    }
}

//Funciones de favoritos
function cargarFav()
{
    let texto = localStorage.getItem(storage);

    if(texto === null)
    {
        return [];
    }

    return JSON.parse(texto);
}

function agregarFav(lista)
{
    let texto = JSON.stringify(lista);
    localStorage.setItem(storage, texto);
}

function gestionarFavs(pelicula)
{
    let encontrada = false;
    favoritos = cargarFav();

    for(let i = 0; i < favoritos.length && !encontrada; i++)
    {
        if(favoritos[i].imdbID == pelicula.imdbID)
        {
            encontrada = true;
        }
    }

    if(encontrada)
    {
        let guardarNuevos = [];

        for(let j = 0; j < favoritos.length; j++)
        {
            if(favoritos[j].imdbID != pelicula.imdbID)
            {
                guardarNuevos.push(favoritos[j]);
            }
        }
        agregarFav(guardarNuevos);
        return false;

    }else{
        favoritos.push({
            imdbID: pelicula.imdbID,
            Title: pelicula.Title,
            Poster: pelicula.Poster,
            Year: pelicula.Year
        });

        agregarFav(favoritos);
        return true;
    }
}

function btnFavs(data)
{
    const btnFav = document.getElementById("btn-toggle-fav");

    const favoritos = cargarFav();
    let esFav = false;

    for(let i = 0; i < favoritos.length && !esFav; i++)
    {
        if(favoritos[i].imdbID == data.imdbID)
        {
            esFav = true;
        }
    }

    if(esFav)
        btnFav.classList.add("fav-activo");
    else
        btnFav.classList.remove("fav-activo")

    btnFav.addEventListener("click", () =>{
       const ahoraEsFav = gestionarFavs(data);
       
        if(ahoraEsFav)
            btnFav.classList.add("fav-activo")
        else
            btnFav.classList.remove("fav-activo")
    });
}

function mostrarFavs()
{
    const contenedor = document.getElementById("lista-favoritos");
    contenedor.innerHTML = "";

    const favoritos = cargarFav();

    for(let i = 0; i < favoritos.length; i++)
    {
        const peli = favoritos[i];

        const div = document.createElement("div");
        const img = document.createElement("img");

        img.src = peli.Poster;
        img.onerror = e => e.target.src = "./img/error.jpg";

        const texto = document.createElement("p");
        texto.textContent = peli.Title + " (" + peli.Year + ")";

        div.appendChild(img);
        div.appendChild(texto);

        contenedor.appendChild(div);
    }
}
window.onload = function()
{
    document.getElementById("form-busqueda").addEventListener("input", ()=>{
        clearTimeout(tiempo);

        tiempo = this.setTimeout(() => {
            buscarPeli();
        }, 500);

    });
    
    document.getElementById("form-busqueda").addEventListener("submit", (event)=>{
        event.preventDefault();
        clearTimeout(tiempo)
        buscarPeli();
    });

    document.getElementById("cerrar-detalle").addEventListener("click", ()=>{
        document.getElementById("detalle-overlay").classList.add("oculto");
    });

    document.getElementById("btn-favoritos").addEventListener("click", () =>{
        mostrarFavs()
        document.getElementById("favoritos-overlay").classList.remove("oculto");
    });


    document.getElementById("cerrar-favoritos").addEventListener("click", () =>{
        document.getElementById("favoritos-overlay").classList.add("oculto");
    });
}

window.onscroll = () => 
{
    let cercaFin =
    window.innerHeight + window.scrollY >= document.body.offsetHeight - 500;
    if (cercaFin) {
        verTipo();
    }
};



