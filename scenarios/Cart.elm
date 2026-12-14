module Cart exposing (Model, Msg(..), init, main, update, view)

import Browser
import Html exposing (Html, button, div, h1, h2, li, p, span, text, ul)
import Html.Attributes exposing (class, disabled)
import Html.Events exposing (onClick)


main : Program () Model Msg
main =
    Browser.sandbox { init = init, update = update, view = view }



-- MODEL: what the app remembers


type alias Model =
    { products : List String
    , cart : List String
    }


init : Model
init =
    { products = [ "Sticker", "Pen", "Mug" ]
    , cart = []
    }



-- UPDATE: what happens after a click


type Msg
    = Add String
    | Remove String
    | Clear


update : Msg -> Model -> Model
update msg model =
    case msg of
        Add product ->
            { model | cart = model.cart ++ [ product ] }

        Remove product ->
            { model | cart = List.filter (\item -> item == product) model.cart } -- @bug

        Clear ->
            { model | cart = [] }



-- VIEW: what is on the screen


view : Model -> Html Msg
view model =
    div [ class "app" ]
        [ h1 [] [ text "Shop" ]
        , div [ class "card" ]
            [ h2 [] [ text "Products" ]
            , ul [ class "list" ] (List.map (viewProduct model.cart) model.products)
            ]
        , div [ class "card" ]
            [ h2 [] [ text "Cart" ]
            , viewCart model.cart
            ]
        ]


viewProduct : List String -> String -> Html Msg
viewProduct cart product =
    let
        alreadyInCart =
            List.member product cart
    in
    li [ class "row spread" ]
        [ span [] [ text product ]
        , button [ class "btn small", disabled alreadyInCart, onClick (Add product) ] [ text "Add to cart" ]
        ]


viewCart : List String -> Html Msg
viewCart cart =
    if List.isEmpty cart then
        p [ class "muted" ] [ text "Your cart is empty." ]

    else
        div []
            [ ul [ class "list" ] (List.map viewCartItem cart)
            , button [ class "btn small secondary", onClick Clear ] [ text "Clear cart" ]
            ]


viewCartItem : String -> Html Msg
viewCartItem product =
    li [ class "row spread" ]
        [ span [] [ text product ]
        , button [ class "btn small danger", onClick (Remove product) ] [ text "Remove" ]
        ]
