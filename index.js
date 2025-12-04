//Funciones
cont = document.getElementById("peliculas");
let contPags = 1;
let buscarTitulo = "";
let elegirAno = "";
let peticionActiva = false;
let tiempo = false;
let tipoFinal = "";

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
        
        const texto = this.document.createElement("p");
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

    poster.onerror = () => poster.src = './img/error.jpg';
    poster.src = data.Poster;

    document.getElementById("detalle-poster").src = data.Poster;
    document.getElementById("detalle-titulo").textContent = data.Title;
    document.getElementById("detalle-year").textContent = data.Year;
    document.getElementById("detalle-runtime").textContent = data.Runtime;
    document.getElementById("detalle-director").textContent = data.Director;
    document.getElementById("detalle-rating").textContent = data.imdbRating;
    document.getElementById("detalle-plot").textContent = data.Plot;
    document.getElementById("detalle-actores").textContent = data.Actors;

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
    })   
}

window.onscroll = () => 
{
    let cercaFin =
    window.innerHeight + window.scrollY >= document.body.offsetHeight - 500;
    if (cercaFin) {
        verTipo();
    }
};



